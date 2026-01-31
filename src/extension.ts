import * as vscode from "vscode";
import { quickPickSwitch } from "./commands/quick-pick-switch";
import { cycleSibling } from "./commands/cycle-sibling";
import { openSettings } from "./commands/settings";
import { getConfig } from "./utils/get-config";

export const activate = (context: vscode.ExtensionContext) => {
  console.info("Prox: Activating extension...");
  context.subscriptions.push(
    vscode.commands.registerCommand("prox.quick-pick-switch", () => {
      return quickPickSwitch(getConfig());
    }),
    vscode.commands.registerCommand("prox.next", () => {
      return cycleSibling(getConfig(), 1);
    }),
    vscode.commands.registerCommand("prox.previous", () => {
      return cycleSibling(getConfig(), -1);
    }),
    vscode.commands.registerCommand("prox.settings", () => {
      return openSettings();
    }),
  );
  console.info("Prox: Extension activated.");
};

export const deactivate = () => {
  console.info("Prox: Deactivating extension...");
};
