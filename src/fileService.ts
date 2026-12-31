import * as vscode from "vscode";
import * as path from "node:path";
import { realpath } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { visibleNames } from "./visibility";
import { t } from "./i18n";
import { Entry, Metadata } from "./messageTypes";
const execute = promisify(execFile);
export class FileService {
  async validate(value: string): Promise<vscode.Uri> {
    const uri = vscode.Uri.parse(value, true);
    if (
      uri.path.split("/").some((segment) => segment === ".." || segment === ".")
    )
      throw new Error(t("error.relativeSegment"));
    if (uri.query || uri.fragment)
      throw new Error(t("error.queryUnsupported"));
    const roots = vscode.workspace.workspaceFolders ?? [];
    const contains = (root: string, target: string) =>
      target === root ||
      target.startsWith(root.endsWith("/") ? root : root + "/");
    const root = roots.find(
      (r) =>
        r.uri.scheme === uri.scheme &&
        r.uri.authority === uri.authority &&
        contains(r.uri.path, uri.path),
    );
    if (!root)
      throw new Error(t("error.outsideWorkspace"));
    if (uri.scheme === "file") {
      const [base, target] = await Promise.all([
        realpath(root.uri.fsPath),
        realpath(uri.fsPath),
      ]);
      const relative = path.relative(base, target);
      if (
        relative === ".." ||
        relative.startsWith(".." + path.sep) ||
        path.isAbsolute(relative)
      )
        throw new Error(t("error.symlinkOutside"));
    } else {
      // Remote providers cannot guarantee a symlink's resolved boundary.
      const relative = uri.path
        .slice(root.uri.path.length)
        .split("/")
        .filter(Boolean);
      let cursor = root.uri;
      for (const segment of relative) {
        cursor = vscode.Uri.joinPath(cursor, segment);
        if (
          (await vscode.workspace.fs.stat(cursor)).type &
          vscode.FileType.SymbolicLink
        )
          throw new Error(
            t("error.remoteSymlink"),
          );
      }
    }
    return uri;
  }
  async list(
    value: string,
    showHidden = false,
    foldersFirst = true,
    sortBy: "name" | "modified" = "name",
  ): Promise<Entry[]> {
    const uri = await this.validate(value);
    const entries = await vscode.workspace.fs.readDirectory(uri);
    const visible = await visibleNames(uri, entries);
    const result = await Promise.all(
      entries
        .filter(
          ([name]) =>
            visible.has(name) && (showHidden || !name.startsWith(".")),
        )
        .map(async ([name, type]) => {
          const child = vscode.Uri.joinPath(uri, name);
          if (type & vscode.FileType.SymbolicLink) {
            try {
              type = (
                await vscode.workspace.fs.stat(
                  await this.validate(child.toString()),
                )
              ).type;
            } catch {
              /* Show unavailable links; selection reports the error. */
            }
          }
          let modified: number | undefined;
          if (sortBy === "modified") {
            try {
              modified = (
                await vscode.workspace.fs.stat(
                  await this.validate(child.toString()),
                )
              ).mtime;
            } catch {
              modified = -1;
            }
          }
          return {
            modified,
            uri: child.toString(),
            name,
            directory: !!(type & vscode.FileType.Directory),
            extension: path.extname(name).slice(1).toLowerCase(),
          };
        }),
    );
    return result.sort(
      (a, b) =>
        (foldersFirst ? Number(b.directory) - Number(a.directory) : 0) ||
        (sortBy === "modified" ? (b.modified ?? -1) - (a.modified ?? -1) : 0) ||
        a.name.localeCompare(b.name, "ko", {
          numeric: true,
          sensitivity: "base",
        }),
    );
  }
  async metadata(value: string): Promise<Metadata> {
    const uri = await this.validate(value);
    const stat = await vscode.workspace.fs.stat(uri);
    return {
      name: path.posix.basename(uri.path),
      extension: path.posix.extname(uri.path).slice(1),
      size: stat.size,
      path: uri.scheme === "file" ? uri.fsPath : uri.toString(),
    };
  }
  async external(value: string): Promise<void> {
    const uri = await this.validate(value);
    if (uri.scheme !== "file" || vscode.env.remoteName)
      throw new Error(t("error.externalLocalOnly"));
    if (!vscode.workspace.isTrusted)
      throw new Error(
        t("error.externalNeedsTrust"),
      );
    if (process.platform === "darwin")
      await execute("/usr/bin/open", [uri.fsPath]);
    else if (process.platform === "linux")
      await execute("xdg-open", [uri.fsPath]);
    else if (process.platform === "win32")
      await execute("rundll32.exe", [
        "url.dll,FileProtocolHandler",
        uri.fsPath,
      ]);
    else throw new Error(t("error.externalUnsupportedPlatform"));
  }
  async open(value: string): Promise<void> {
    const uri = await this.validate(value);
    try {
      await vscode.commands.executeCommand("vscode.open", uri);
    } catch {
      const action = await vscode.window.showWarningMessage(
        t("error.openInVSCodeFailed"),
        t("toolbar.openExternal"),
      );
      if (action) await this.external(value);
    }
  }
}
