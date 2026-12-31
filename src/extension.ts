import * as vscode from "vscode";
import { ExplorerProvider } from "./explorerProvider";

const VIEW_ID = "finderview.view";

type OpenLocation = "panel" | "editor";

function configuredLocation(): OpenLocation {
  return vscode.workspace
    .getConfiguration("finderview")
    .get<string>("openLocation", "panel") === "editor"
    ? "editor"
    : "panel";
}

function activeLocation(resource?: vscode.Uri): vscode.Uri | undefined {
  if (resource instanceof vscode.Uri) return resource;
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  return input &&
    typeof input === "object" &&
    "uri" in input &&
    input.uri instanceof vscode.Uri
    ? input.uri
    : undefined;
}

class ExplorerViewProvider
  implements vscode.WebviewViewProvider, vscode.Disposable
{
  private provider: ExplorerProvider | undefined;
  private pendingLocation: vscode.Uri | undefined;
  constructor(private extensionUri: vscode.Uri) {}

  resolveWebviewView(view: vscode.WebviewView): void {
    view.webview.options = {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.joinPath(this.extensionUri, "media")],
    };
    const provider = new ExplorerProvider(
      view,
      this.extensionUri,
      this.pendingLocation,
      "panel",
    );
    this.pendingLocation = undefined;
    this.provider = provider;
    view.onDidDispose(() => {
      if (this.provider === provider) this.provider = undefined;
      provider.dispose();
    });
    void provider.initialize();
  }

  async reveal(location?: vscode.Uri): Promise<void> {
    if (!location) return;
    if (this.provider) await this.provider.revealLocation(location);
    else this.pendingLocation = location;
  }

  dispose(): void {
    this.provider?.dispose();
    this.provider = undefined;
  }
}

export function activate(context: vscode.ExtensionContext) {
  let panel: vscode.WebviewPanel | undefined;
  let provider: ExplorerProvider | undefined;
  const viewProvider = new ExplorerViewProvider(context.extensionUri);

  const openEditor = async (location?: vscode.Uri) => {
    if (panel) {
      panel.reveal();
      if (location && vscode.workspace.getWorkspaceFolder(location))
        await provider?.revealLocation(location);
      return;
    }
    panel = vscode.window.createWebviewPanel(
      "columnExplorer",
      "FinderView",
      vscode.ViewColumn.Active,
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(context.extensionUri, "media"),
        ],
        retainContextWhenHidden: true,
      },
    );
    panel.iconPath = {
      light: vscode.Uri.joinPath(
        context.extensionUri,
        "media",
        "finderview-light.svg",
      ),
      dark: vscode.Uri.joinPath(
        context.extensionUri,
        "media",
        "finderview-dark.svg",
      ),
    };
    provider = new ExplorerProvider(
      panel,
      context.extensionUri,
      location,
      "editor",
    );
    context.subscriptions.push(
      provider,
      panel.onDidDispose(() => {
        panel = undefined;
        provider = undefined;
      }),
    );
    await provider.initialize();
  };

  context.subscriptions.push(
    viewProvider,
    vscode.window.registerWebviewViewProvider(VIEW_ID, viewProvider, {
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand(
      "columnExplorer.open",
      async (resource?: vscode.Uri) => {
        const location = activeLocation(resource);
        if (configuredLocation() === "editor") {
          await openEditor(location);
          return;
        }
        await vscode.commands.executeCommand(`${VIEW_ID}.focus`);
        await viewProvider.reveal(location);
      },
    ),
  );
}
