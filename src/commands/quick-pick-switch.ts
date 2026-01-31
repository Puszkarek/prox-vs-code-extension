import * as vscode from "vscode";
import * as path from "path";
import { getSiblings } from "../utils/files";
import { Config } from "../interfaces/config.interface";
import { openSiblingAndManageTabs } from "../utils/tabs";

export const quickPickSwitch = async (config: Config) => {
  const siblings = await getSiblings(config, false);
  const editor = vscode.window.activeTextEditor;
  const activeTab = vscode.window.tabGroups.activeTabGroup?.activeTab;

  const currentUri = editor?.document.uri;
  const isDirty = (editor?.document.isDirty || activeTab?.isDirty) ?? false;

  if (siblings.length === 0) {
    vscode.window.showInformationMessage("Prox: No sibling files found.");
    return;
  }

  const items = siblings.map((uri) => ({
    label: path.basename(uri.fsPath),
    description: vscode.workspace.asRelativePath(uri),
    uri: uri,
    iconPath: new vscode.ThemeIcon("file"),
  }));

  const selected = await vscode.window.showQuickPick(items, {
    placeHolder: "Prox: Select a sibling to switch to",
    matchOnDescription: true,
  });

  if (selected) {
    await openSiblingAndManageTabs(
      config,
      selected.uri,
      activeTab,
      currentUri,
      isDirty,
    );
  }
};
