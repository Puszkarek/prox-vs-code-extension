import * as vscode from "vscode";
import { Config } from "../interfaces/config.interface";

/**
 * Evaluates whether the previous tab can be safely closed based on user preferences
 * and the state of the workspace.
 */
const getShouldCloseCurrent = ({
  config,
  activeTab,
  isDirty,
}: {
  config: Config;
  activeTab?: vscode.Tab;
  isDirty?: boolean;
}): boolean => {
  if (!config.closeCurrentTab || !activeTab || isDirty) {
    return false;
  }

  // VS Code handles preview tabs automatically by reusing the slot.
  // If we open a new tab (even pinned), the preview tab is usually replaced.
  if (activeTab.isPreview) {
    return false;
  }

  return true;
};

export const openSiblingAndManageTabs = async (
  config: Config,
  targetUri: vscode.Uri,
  activeTab?: vscode.Tab,
  currentUri?: vscode.Uri,
  isDirty?: boolean,
) => {
  // 1. Determine whether the previous tab can be safely closed
  const shouldCloseCurrent = getShouldCloseCurrent({
    config,
    activeTab,
    isDirty,
  });

  // 2. Open the target document
  const doc = await vscode.workspace.openTextDocument(targetUri);
  await vscode.window.showTextDocument(doc, {
    preview: config.openNewTabAsPreview && !isDirty,
  });

  // 3. If we should close the previous tab, find it AGAIN.
  // We can't use the previous reference because showTextDocument might have invalidated it.
  if (shouldCloseCurrent && currentUri) {
    const freshTabs = vscode.window.tabGroups.all.flatMap((g) => g.tabs);
    const tabToClose = freshTabs.find(
      (t) =>
        t.input instanceof vscode.TabInputText &&
        t.input.uri.toString() === currentUri.toString() &&
        // Safety: make sure we don't accidentally close the target we just opened
        // if they somehow share the same URI (though they shouldn't as siblings).
        t.input.uri.toString() !== targetUri.toString(),
    );

    if (tabToClose) {
      try {
        await vscode.window.tabGroups.close(tabToClose);
      } catch (e) {
        console.error("Prox: Failed to close previous tab", e);
      }
    }
  }
};
