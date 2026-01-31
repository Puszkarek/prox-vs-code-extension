import * as vscode from "vscode";

export const openSettings = async () => {
  await vscode.commands.executeCommand(
    "workbench.action.openSettings",
    "@ext:puszkarek.prox",
  );
};
