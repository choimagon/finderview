import * as vscode from "vscode";
import * as path from "node:path";
import * as os from "node:os";
import {
  mkdtemp,
  mkdir,
  appendFile,
  writeFile,
  rm,
  realpath,
} from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { FileService } from "./fileService";
import { t } from "./i18n";

export type ConflictChoice = "overwrite" | "rename" | "skip" | "cancel";
export interface OperationDialogs {
  conflict(name: string): Promise<ConflictChoice>;
  name(current: string): Promise<string | undefined>;
}
const defaultDialogs: OperationDialogs = {
  async conflict(name) {
    const choice = await vscode.window.showQuickPick(
      [
        {
          label: t("dialog.overwrite"),
          description: t("dialog.overwriteDescription"),
          value: "overwrite" as const,
        },
        {
          label: t("dialog.saveAs"),
          description: t("dialog.saveAsDescription"),
          value: "rename" as const,
        },
        {
          label: t("dialog.skip"),
          description: t("dialog.skipDescription"),
          value: "skip" as const,
        },
        {
          label: t("dialog.cancel"),
          description: t("dialog.cancelDescription"),
          value: "cancel" as const,
        },
      ],
      {
        title: t("dialog.conflictTitle", { name }),
        placeHolder: t("dialog.conflictPlaceholder"),
        ignoreFocusOut: true,
      },
    );
    return choice?.value ?? "cancel";
  },
  async name(current) {
    return vscode.window.showInputBox({
      title: t("dialog.renameTitle"),
      prompt: t("dialog.renamePrompt"),
      value: current,
      ignoreFocusOut: true,
      validateInput: (value) =>
        validName(value)
          ? undefined
          : t("dialog.invalidNameHint"),
    });
  },
};
function validName(value: unknown): value is string {
  return (
    typeof value === "string" &&
    !!value.trim() &&
    value !== "." &&
    value !== ".." &&
    !value.includes("/") &&
    !value.includes("\\") &&
    !value.includes("\0") &&
    (process.platform !== "win32" || !/[<>:"|?*]/.test(value))
  );
}
type Upload = {
  directory: string;
  target: string;
  files: Map<string, number>;
  total: number;
};
export class FileOperations implements vscode.Disposable {
  private uploads = new Map<string, Upload>();
  constructor(
    private files: FileService,
    private confirm: (message: string) => Promise<boolean> = async (message) => {
      const action = t("dialog.moveToTrash");
      return (
        (await vscode.window.showWarningMessage(message, { modal: true }, action)) ===
        action
      );
    },
    private dialogs: OperationDialogs = defaultDialogs,
  ) {}

  private trusted() {
    if (!vscode.workspace.isTrusted)
      throw new Error(
        t("error.trustedRequired"),
      );
  }
  private async directory(value: string) {
    this.trusted();
    const uri = await this.files.validate(value);
    if (
      !((await vscode.workspace.fs.stat(uri)).type & vscode.FileType.Directory)
    )
      throw new Error(t("error.selectDestinationFolder"));
    return uri;
  }
  private async sources(values: string[]) {
    this.trusted();
    if (
      !Array.isArray(values) ||
      !values.length ||
      values.length > 10000 ||
      values.some((value) => typeof value !== "string")
    )
      throw new Error(t("status.selectFileOrFolder"));
    const sources = await Promise.all(
      [...new Set(values)].map((value) => this.files.validate(value)),
    );
    for (const source of sources) {
      if (
        (vscode.workspace.workspaceFolders ?? []).some(
          (root) => root.uri.toString() === source.toString(),
        )
      )
        throw new Error(t("error.rootNotMovable"));
    }
    return sources.filter(
      (source) =>
        !sources.some(
          (parent) =>
            parent !== source &&
            parent.scheme === source.scheme &&
            parent.authority === source.authority &&
            source.path.startsWith(parent.path.replace(/\/$/, "") + "/"),
        ),
    );
  }
  private async absent(uri: vscode.Uri) {
    try {
      await vscode.workspace.fs.stat(uri);
    } catch (error) {
      if (
        error instanceof vscode.FileSystemError &&
        error.code === "FileNotFound"
      )
        return;
      throw error;
    }
    throw new Error(
      t("error.nameExistsNotOverwritten", { name: path.posix.basename(uri.path) }),
    );
  }
  async transfer(values: string[], target: string, copy = false) {
    const sources = await this.sources(values);
    const directory = await this.directory(target);
    return this.transferInto(sources, directory, copy);
  }
  async addFromPicker(target: string) {
    const directory = await this.directory(target);
    const sources = await vscode.window.showOpenDialog({
      title: t("dialog.pickFilesTitle"),
      openLabel: t("dialog.pickFilesOpenLabel"),
      canSelectFiles: true,
      canSelectFolders: false,
      canSelectMany: true,
    });
    if (!sources?.length) return 0;
    return this.transferInto(sources, directory, true);
  }
  private protectRoot(uri: vscode.Uri) {
    if (
      (vscode.workspace.workspaceFolders ?? []).some(
        (root) => root.uri.toString() === uri.toString(),
      )
    )
      throw new Error(t("error.rootNotRenamable"));
  }
  private async existing(
    uri: vscode.Uri,
  ): Promise<vscode.FileStat | undefined> {
    try {
      return await vscode.workspace.fs.stat(uri);
    } catch (error) {
      if (
        error instanceof vscode.FileSystemError &&
        error.code === "FileNotFound"
      )
        return undefined;
      throw error;
    }
  }
  private async resolveDestination(
    source: vscode.Uri,
    destination: vscode.Uri,
    names: Set<string>,
  ) {
    for (let attempts = 0; attempts < 100; attempts++) {
      this.protectRoot(destination);
      const name = path.posix.basename(destination.path).normalize("NFC");
      const key = process.platform === "linux" ? name : name.toLowerCase();
      const existing = await this.existing(destination);
      if (!existing && !names.has(key)) {
        names.add(key);
        return { source, destination, existing: undefined };
      }
      const choice = await this.dialogs.conflict(name);
      if (choice === "cancel") return { cancel: true } as const;
      if (choice === "skip") return undefined;
      if (choice === "overwrite") {
        if (names.has(key))
          throw new Error(
            t("error.duplicateDestinationName"),
          );
        await this.files.validate(destination.toString());
        names.add(key);
        return { source, destination, existing };
      }
      const newName = await this.dialogs.name(
        path.posix.basename(destination.path),
      );
      if (newName === undefined) return { cancel: true } as const;
      if (!validName(newName))
        throw new Error(t("error.invalidName"));
      destination = vscode.Uri.joinPath(
        vscode.Uri.joinPath(destination, ".."),
        newName,
      );
    }
    throw new Error(t("error.conflictUnresolved"));
  }
  private async noOverlap(source: vscode.Uri, destination: vscode.Uri) {
    if (
      source.scheme !== destination.scheme ||
      source.authority !== destination.authority
    )
      return;
    const paths = [[source.path, destination.path]];
    if (source.scheme === "file" && (await this.existing(destination)))
      paths.push(
        await Promise.all([
          realpath(source.fsPath),
          realpath(destination.fsPath),
        ]),
      );
    for (const [from, to] of paths) {
      const left =
        process.platform === "linux"
          ? from.normalize("NFC")
          : from.normalize("NFC").toLowerCase();
      const right =
        process.platform === "linux"
          ? to.normalize("NFC")
          : to.normalize("NFC").toLowerCase();
      if (left === right || left.startsWith(right.replace(/\/$/, "") + "/"))
        throw new Error(
          t("error.cannotOverwriteSelf"),
        );
    }
  }
  private async transferInto(
    sources: readonly vscode.Uri[],
    directory: vscode.Uri,
    copy: boolean,
  ) {
    const plan: {
      source: vscode.Uri;
      destination: vscode.Uri;
      existing?: vscode.FileStat;
    }[] = [];
    const names = new Set<string>();
    for (const source of sources) {
      const destination = vscode.Uri.joinPath(
        directory,
        path.posix.basename(source.path),
      );
      if (source.toString() === destination.toString()) continue;
      if (
        source.scheme === directory.scheme &&
        source.authority === directory.authority &&
        directory.path.startsWith(source.path.replace(/\/$/, "") + "/")
      )
        throw new Error(t("error.cannotMoveIntoChild"));
      if (
        source.scheme === "file" &&
        directory.scheme === "file" &&
        (await vscode.workspace.fs.stat(source)).type &
          vscode.FileType.Directory
      ) {
        const [base, target] = await Promise.all([
          realpath(source.fsPath),
          realpath(directory.fsPath),
        ]);
        const relative = path.relative(base, target);
        if (
          !relative ||
          (relative !== ".." &&
            !relative.startsWith(".." + path.sep) &&
            !path.isAbsolute(relative))
        )
          throw new Error(
            t("error.cannotMoveIntoItself"),
          );
      }
      const resolved = await this.resolveDestination(
        source,
        destination,
        names,
      );
      if (resolved && "cancel" in resolved) return 0;
      if (resolved) {
        await this.noOverlap(source, resolved.destination);
        plan.push(resolved);
      }
    }
    for (const item of plan)
      for (const source of sources)
        await this.noOverlap(source, item.destination);
    let completed = 0;
    try {
      for (const item of plan) {
        await this.directory(directory.toString());
        if (!copy) await this.files.validate(item.source.toString());
        await this.replaceExisting(item.destination, item.existing);
        if (copy)
          await vscode.workspace.fs.copy(item.source, item.destination, {
            overwrite: false,
          });
        else await this.renameResource(item.source, item.destination);
        completed++;
      }
    } catch (error) {
      throw new Error(
        t("error.stoppedAfter", { completed, error: error instanceof Error ? error.message : String(error) }),
      );
    }
    return completed;
  }
  private async renameResource(source: vscode.Uri, destination: vscode.Uri) {
    const edit = new vscode.WorkspaceEdit();
    edit.renameFile(source, destination, {
      overwrite: false,
      ignoreIfExists: false,
    });
    if (!(await vscode.workspace.applyEdit(edit)))
      throw new Error(t("error.moveRenameFailed"));
  }
  private async replaceExisting(
    destination: vscode.Uri,
    expected?: vscode.FileStat,
  ) {
    if (!expected) {
      await this.absent(destination);
      return;
    }
    this.protectRoot(destination);
    await this.files.validate(destination.toString());
    const current = await vscode.workspace.fs.stat(destination);
    if (
      current.type !== expected.type ||
      current.size !== expected.size ||
      current.mtime !== expected.mtime ||
      current.ctime !== expected.ctime
    )
      throw new Error(
        t("error.destinationChanged"),
      );
    // Never silently delete permanently when the trash provider is unavailable.
    await vscode.workspace.fs.delete(destination, {
      recursive: true,
      useTrash: true,
    });
  }
  async rename(value: string) {
    const [source] = await this.sources([value]);
    const name = await this.dialogs.name(path.posix.basename(source.path));
    if (name === undefined) return 0;
    if (!validName(name))
      throw new Error(t("error.invalidName"));
    const parent = vscode.Uri.joinPath(source, "..");
    const destination = vscode.Uri.joinPath(parent, name);
    if (source.toString() === destination.toString()) return 0;
    if (source.scheme === "file" && (await this.existing(destination))) {
      if (
        (await realpath(source.fsPath)) === (await realpath(destination.fsPath))
      ) {
        const temporary = vscode.Uri.joinPath(
          parent,
          `.finderview-rename-${randomUUID()}`,
        );
        await this.files.validate(source.toString());
        await this.renameResource(source, temporary);
        try {
          await this.renameResource(temporary, destination);
        } catch (error) {
          await this.renameResource(temporary, source);
          throw error;
        }
        return 1;
      }
    }
    const resolved = await this.resolveDestination(
      source,
      destination,
      new Set(),
    );
    if (!resolved || "cancel" in resolved) return 0;
    await this.noOverlap(source, resolved.destination);
    await this.directory(parent.toString());
    await this.files.validate(source.toString());
    await this.replaceExisting(resolved.destination, resolved.existing);
    await this.renameResource(source, resolved.destination);
    return 1;
  }
  async trash(values: string[]) {
    const sources = await this.sources(values);
    const names = sources
      .slice(0, 5)
      .map((uri) => path.posix.basename(uri.path))
      .join("\n");
    if (
      !(await this.confirm(
        t("dialog.trashConfirm", { count: sources.length, names, more: sources.length > 5 ? "\n…" : "" }),
      ))
    )
      return 0;
    let completed = 0;
    try {
      for (const source of sources) {
        await this.sources([source.toString()]);
        await vscode.workspace.fs.delete(source, {
          recursive: true,
          useTrash: true,
        });
        completed++;
      }
    } catch (error) {
      throw new Error(
        t("error.stoppedAfterTrash", { completed, error: String(error) }),
      );
    }
    return completed;
  }
  private relative(value: unknown) {
    if (
      typeof value !== "string" ||
      !value ||
      value.includes("\\") ||
      value.includes("\0") ||
      value.startsWith("/") ||
      value
        .split("/")
        .some(
          (part) => !part || part === "." || part === ".." || /[:]/.test(part),
        )
    )
      throw new Error(t("error.invalidPath"));
    return value;
  }
  async startUpload(target: string) {
    await this.directory(target);
    if (this.uploads.size >= 4)
      throw new Error(t("error.finishUploadFirst"));
    const id = randomUUID();
    const directory = await mkdtemp(
      path.join(os.tmpdir(), "finderview-import-"),
    );
    this.uploads.set(id, { directory, target, files: new Map(), total: 0 });
    return id;
  }
  async upload(
    id: string,
    relativePath: string,
    data?: string,
    offset?: number,
    directory = false,
  ) {
    this.trusted();
    const session = this.uploads.get(id);
    if (!session) throw new Error(t("error.uploadExpired"));
    const relative = this.relative(relativePath);
    const destination = path.join(session.directory, ...relative.split("/"));
    if (directory) {
      await mkdir(destination, { recursive: true });
      return;
    }
    if (
      typeof data !== "string" ||
      data.length > 720000 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
        data,
      )
    )
      throw new Error(t("error.invalidFileData"));
    const bytes = Buffer.from(data, "base64");
    const current = session.files.get(relative);
    if (offset !== (current ?? 0) || !Number.isSafeInteger(offset))
      throw new Error(t("error.invalidTransferOrder"));
    if (session.total + bytes.length > 1024 * 1024 * 1024)
      throw new Error(t("status.tooLarge"));
    await mkdir(path.dirname(destination), { recursive: true });
    if (current === undefined)
      await writeFile(destination, bytes, { flag: "wx" });
    else await appendFile(destination, bytes);
    session.files.set(relative, (current ?? 0) + bytes.length);
    session.total += bytes.length;
  }
  async finishUpload(id: string) {
    const session = this.uploads.get(id);
    if (!session) throw new Error(t("error.uploadExpired"));
    try {
      const directory = await this.directory(session.target);
      const staged = await vscode.workspace.fs.readDirectory(
        vscode.Uri.file(session.directory),
      );
      if (!staged.length) return 0;
      return await this.transferInto(
        staged.map(([name]) =>
          vscode.Uri.file(path.join(session.directory, name)),
        ),
        directory,
        true,
      );
    } finally {
      await this.cancelUpload(id);
    }
  }
  async cancelUpload(id: string) {
    const session = this.uploads.get(id);
    this.uploads.delete(id);
    if (session) await rm(session.directory, { recursive: true, force: true });
  }
  dispose() {
    for (const id of this.uploads.keys())
      void this.cancelUpload(id).catch(() => {});
  }
}
