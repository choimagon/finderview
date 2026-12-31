import * as vscode from "vscode";
import { randomBytes } from "node:crypto";
import { FileService } from "./fileService";
import { FileOperations } from "./fileOperations";
import { messages, resolveLocale, t } from "./i18n";
import {
  ExplorerState,
  ClientMessage,
  Column,
  OperationMessage,
} from "./messageTypes";
export interface WebviewHost {
  readonly webview: vscode.Webview;
  onDidDispose(listener: () => void): vscode.Disposable;
}
export class ExplorerProvider implements vscode.Disposable {
  readonly files = new FileService();
  readonly operations = new FileOperations(this.files);
  private operationQueue: Promise<void> = Promise.resolve();
  state: ExplorerState = {
    type: "state",
    roots: [],
    root: "",
    columns: [],
    showHidden: true,
    foldersFirst: true,
    sortBy: "name",
    busy: false,
  };
  private disposables: vscode.Disposable[] = [];
  private timer?: ReturnType<typeof setTimeout>;
  private watchers: vscode.Disposable[] = [];
  private revision = 0;
  private disposed = false;
  private initialLocation?: vscode.Uri;
  constructor(
    private host: WebviewHost,
    private extensionUri: vscode.Uri,
    initialLocation?: vscode.Uri,
    private hostKind: "editor" | "panel" = "editor",
  ) {
    this.initialLocation = initialLocation;
    this.disposables.push(
      host.webview.onDidReceiveMessage((m) => {
        void this.receive(m);
      }),
      vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("finderview.language"))
          void this.initialize();
        if (
          event.affectsConfiguration("files.exclude") ||
          event.affectsConfiguration("explorer.excludeGitIgnore")
        )
          void this.refresh();
      }),
      vscode.workspace.onDidChangeWorkspaceFolders(() => {
        this.watch();
        void this.refresh();
      }),
    );
    this.watch();
    this.disposables.push(host.onDidDispose(() => this.dispose()));
  }
  private watch() {
    for (const watcher of this.watchers) watcher.dispose();
    this.watchers = [];
    for (const root of vscode.workspace.workspaceFolders ?? []) {
      const watcher = vscode.workspace.createFileSystemWatcher(
        new vscode.RelativePattern(root, "**/*"),
      );
      const schedule = () => {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          if (this.state.operationBusy) {
            schedule();
            return;
          }
          void this.refresh();
        }, 180);
      };
      this.watchers.push(
        watcher,
        watcher.onDidCreate(schedule),
        watcher.onDidDelete(schedule),
        watcher.onDidChange(schedule),
      );
    }
  }
  async initialize() {
    const webview = this.host.webview;
    const media = vscode.Uri.joinPath(this.extensionUri, "media");
    const html = Buffer.from(
      await vscode.workspace.fs.readFile(
        vscode.Uri.joinPath(media, "index.html"),
      ),
    ).toString("utf8");
    const locale = resolveLocale();
    const values: Record<string, string> = {
      cspSource: webview.cspSource,
      nonce: randomBytes(24).toString("hex"),
      lang: locale,
      hostClass: this.hostKind === "panel" ? "host-panel" : "host-editor",
      i18n: JSON.stringify(messages[locale]).replace(/</g, "\\u003c"),
      scriptUri: webview
        .asWebviewUri(vscode.Uri.joinPath(media, "explorer.js"))
        .toString(),
      styleUri: webview
        .asWebviewUri(vscode.Uri.joinPath(media, "explorer.css"))
        .toString(),
    };
    webview.html = html.replace(
      /\{\{(\w+)\}\}/g,
      (_, key: string) => values[key] ?? "",
    );
  }
  private emit() {
    if (!this.disposed) void this.host.webview.postMessage(this.state);
  }
  async receive(raw: unknown): Promise<void> {
    if (!raw || typeof raw !== "object" || !("type" in raw)) return;
    const message = raw as ClientMessage;
    if (message.type === "operation") {
      this.operationQueue = this.operationQueue.then(() =>
        this.runOperation(message),
      );
      return this.operationQueue;
    }
    try {
      switch (message.type) {
        case "ready": {
          const location = this.initialLocation;
          this.initialLocation = undefined;
          if (location) await this.revealLocation(location);
          else await this.refresh();
          break;
        }
        case "refresh":
          await this.refresh();
          break;
        case "root": {
          if (!this.state.roots.some((r) => r.uri === message.uri))
            throw new Error(t("error.invalidRoot"));
          this.state.root = message.uri;
          this.state.columns = [];
          this.state.metadata = undefined;
          await this.refresh();
          break;
        }
        case "options":
          if (
            typeof message.showHidden !== "boolean" ||
            typeof message.foldersFirst !== "boolean" ||
            (message.sortBy !== undefined &&
              message.sortBy !== "name" &&
              message.sortBy !== "modified")
          )
            return;
          this.state.showHidden = message.showHidden;
          this.state.foldersFirst = message.foldersFirst;
          this.state.sortBy = message.sortBy ?? "name";
          await this.refresh();
          break;
        case "select":
          await this.select(
            message.uri,
            message.column,
            message.toggle === true,
          );
          break;
        case "open":
        case "external":
        case "copy":
        case "reveal": {
          if (typeof message.uri !== "string") return;
          const uri = await this.files.validate(message.uri);
          if (message.type === "open") await this.files.open(message.uri);
          else if (message.type === "external")
            await this.files.external(message.uri);
          else if (message.type === "copy")
            await vscode.env.clipboard.writeText(
              uri.scheme === "file" ? uri.fsPath : uri.toString(),
            );
          else {
            if (uri.scheme !== "file" || vscode.env.remoteName)
              throw new Error(t("error.revealLocalOnly"));
            await vscode.commands.executeCommand("revealFileInOS", uri);
          }
          break;
        }
      }
    } catch (error) {
      this.state.busy = false;
      this.state.error = error instanceof Error ? error.message : String(error);
      this.emit();
    }
  }
  private async runOperation(message: OperationMessage) {
    if (this.disposed || typeof message.requestId !== "string") return;
    const reply: {
      type: string;
      requestId: string;
      ok: boolean;
      uploadId?: string;
      count?: number;
      error?: string;
    } = { type: "operationResult", requestId: message.requestId, ok: false };
    const chunk = message.action === "upload-chunk";
    if (!chunk) {
      this.state.operationBusy = true;
      this.state.error = undefined;
      this.emit();
    }
    try {
      switch (message.action) {
        case "transfer":
          if (
            typeof message.target !== "string" ||
            (message.copy !== undefined && typeof message.copy !== "boolean")
          )
            throw new Error(t("error.invalidTarget"));
          reply.count = await this.operations.transfer(
            message.uris!,
            message.target,
            message.copy === true,
          );
          break;
        case "move": {
          if (!Array.isArray(message.uris) || !message.uris.length)
            throw new Error(t("error.selectMoveItems"));
          for (const uri of message.uris) await this.files.validate(uri);
          const target = await vscode.window.showOpenDialog({
            title: t("error.moveDialogTitle"),
            openLabel: t("error.moveDialogOpenLabel"),
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            defaultUri: vscode.Uri.parse(this.state.root),
          });
          reply.count = target?.[0]
            ? await this.operations.transfer(message.uris, target[0].toString())
            : 0;
          break;
        }
        case "rename":
          if (
            !Array.isArray(message.uris) ||
            message.uris.length !== 1 ||
            typeof message.uris[0] !== "string"
          )
            throw new Error(t("error.selectOneRename"));
          reply.count = await this.operations.rename(message.uris[0]);
          break;
        case "trash":
          reply.count = await this.operations.trash(message.uris!);
          break;
        case "add":
          if (typeof message.target !== "string")
            throw new Error(t("error.selectTargetFolder"));
          reply.count = await this.operations.addFromPicker(message.target);
          break;
        case "upload-start":
          if (typeof message.target !== "string")
            throw new Error(t("error.selectTargetFolder"));
          reply.uploadId = await this.operations.startUpload(message.target);
          break;
        case "upload-chunk":
          if (
            typeof message.uploadId !== "string" ||
            (message.directory !== undefined &&
              typeof message.directory !== "boolean")
          )
            throw new Error(t("error.invalidTransfer"));
          await this.operations.upload(
            message.uploadId,
            message.relativePath!,
            message.data,
            message.offset,
            message.directory,
          );
          break;
        case "upload-finish":
          if (typeof message.uploadId !== "string")
            throw new Error(t("error.invalidTransfer"));
          reply.count = await this.operations.finishUpload(message.uploadId);
          break;
        case "upload-cancel":
          if (typeof message.uploadId !== "string")
            throw new Error(t("error.invalidTransfer"));
          await this.operations.cancelUpload(message.uploadId);
          break;
        default:
          throw new Error(t("error.unsupportedOperation"));
      }
      reply.ok = true;
      if (
        [
          "transfer",
          "move",
          "trash",
          "rename",
          "add",
          "upload-finish",
        ].includes(message.action)
      )
        await this.refresh();
    } catch (error) {
      reply.error = error instanceof Error ? error.message : String(error);
      if (typeof message.uploadId === "string")
        await this.operations.cancelUpload(message.uploadId).catch(() => {});
      await this.refresh();
      this.state.error = reply.error;
    } finally {
      if (
        !reply.ok ||
        !["upload-start", "upload-chunk"].includes(message.action)
      )
        this.state.operationBusy = false;
      if (!chunk || !reply.ok) this.emit();
      if (!this.disposed) await this.host.webview.postMessage(reply);
    }
  }
  async select(uri: string, index: number, toggle = false) {
    if (!Number.isInteger(index) || index < 0) return;
    const column = this.state.columns[index];
    const entry = column?.entries.find((e) => e.uri === uri);
    if (!entry) return;
    const collapse =
      toggle &&
      entry.directory &&
      column.selected === uri &&
      !column.collapsed &&
      (this.state.columns[index + 1]?.uri === uri || this.state.busy);
    const token = ++this.revision;
    this.state.columns = this.state.columns.slice(0, index + 1);
    column.collapsed = collapse;
    column.selected = uri;
    this.state.error = undefined;
    this.state.metadata = undefined;
    this.state.busy = true;
    this.emit();
    try {
      const metadata = await this.files.metadata(uri);
      const child =
        entry.directory && !collapse
          ? await this.load(uri, entry.name)
          : undefined;
      if (token !== this.revision) return;
      this.state.metadata = metadata;
      if (child) this.state.columns.push(child);
    } catch (error) {
      if (token === this.revision)
        this.state.error =
          error instanceof Error ? error.message : String(error);
    } finally {
      if (token === this.revision) {
        this.state.busy = false;
        this.emit();
      }
    }
  }
  async revealLocation(location: vscode.Uri) {
    const root = vscode.workspace.getWorkspaceFolder(location);
    if (!root) {
      await this.refresh();
      return;
    }
    const token = ++this.revision;
    this.state.busy = true;
    this.state.error = undefined;
    this.emit();
    try {
      const target = await this.files.validate(location.toString());
      const relative = target.path
        .slice(root.uri.path.length)
        .split("/")
        .filter(Boolean);
      if (relative.some((segment) => segment.startsWith(".")))
        this.state.showHidden = true;
      const columns: Column[] = [];
      let uri = root.uri;
      let name = root.name;
      let metadata;
      for (let index = 0; ; index++) {
        const column = await this.load(uri.toString(), name);
        columns.push(column);
        if (index >= relative.length) break;
        const entry = column.entries.find(
          (item) => item.name === relative[index],
        );
        if (!entry) throw new Error(t("error.currentPathNotFound"));
        column.selected = entry.uri;
        metadata = await this.files.metadata(entry.uri);
        if (!entry.directory) break;
        uri = vscode.Uri.parse(entry.uri);
        name = entry.name;
      }
      if (token !== this.revision) return;
      this.state.roots = (vscode.workspace.workspaceFolders ?? []).map(
        (folder) => ({ uri: folder.uri.toString(), name: folder.name }),
      );
      this.state.root = root.uri.toString();
      this.state.columns = columns;
      this.state.metadata = metadata;
    } catch (error) {
      if (token === this.revision)
        this.state.error =
          error instanceof Error ? error.message : String(error);
    } finally {
      if (token === this.revision) {
        this.state.busy = false;
        this.emit();
      }
    }
  }
  private async load(uri: string, name: string): Promise<Column> {
    return {
      uri,
      name,
      entries: await this.files.list(
        uri,
        this.state.showHidden,
        this.state.foldersFirst,
        this.state.sortBy,
      ),
    };
  }
  async refresh() {
    const token = ++this.revision;
    this.state.roots = (vscode.workspace.workspaceFolders ?? []).map((r) => ({
      uri: r.uri.toString(),
      name: r.name,
    }));
    if (!this.state.roots.some((r) => r.uri === this.state.root)) {
      this.state.root = this.state.roots[0]?.uri ?? "";
      this.state.columns = [];
    }
    this.state.busy = true;
    this.state.error = undefined;
    this.emit();
    const previous = this.state.columns;
    const columns: Column[] = [];
    let metadata;
    try {
      if (this.state.root) {
        let uri = this.state.root;
        let name = this.state.roots.find((r) => r.uri === uri)!.name;
        for (let index = 0; ; index++) {
          let column: Column;
          try {
            column = await this.load(uri, name);
          } catch (error) {
            if (!index)
              columns.push({ uri, name, entries: [], error: String(error) });
            break;
          }
          columns.push(column);
          const entry = column.entries.find(
            (e) => e.uri === previous[index]?.selected,
          );
          if (!entry) break;
          column.selected = entry.uri;
          try {
            metadata = await this.files.metadata(entry.uri);
          } catch {
            column.selected = undefined;
            break;
          }
          column.collapsed =
            entry.directory && previous[index]?.collapsed === true;
          if (!entry.directory || column.collapsed) break;
          uri = entry.uri;
          name = entry.name;
        }
      }
      if (token === this.revision) {
        this.state.columns = columns;
        this.state.metadata = metadata;
      }
    } finally {
      if (token === this.revision) {
        this.state.busy = false;
        this.emit();
      }
    }
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    ++this.revision;
    clearTimeout(this.timer);
    void this.operationQueue.finally(() => this.operations.dispose());
    for (const item of [...this.disposables, ...this.watchers]) item.dispose();
  }
}
