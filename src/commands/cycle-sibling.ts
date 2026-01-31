import * as vscode from "vscode";
import * as path from "path";
import { getSiblings } from "../utils/files";

import { Config } from "../interfaces/config.interface";
import { openSiblingAndManageTabs } from "../utils/tabs";

const clampNextIndex = (
  currentIndex: number,
  direction: number,
  siblingsLength: number,
) => {
  const nextIndex = (currentIndex + direction) % siblingsLength;
  if (nextIndex < 0) {
    return siblingsLength - 1;
  }

  return nextIndex;
};

export const cycleSibling = async (config: Config, direction: number) => {
  const editor = vscode.window.activeTextEditor;

  // Check if there is no file open
  if (!editor) {
    return;
  }

  const activeTab = vscode.window.tabGroups.activeTabGroup?.activeTab;
  const currentUri = editor.document.uri;
  const isDirty = editor.document.isDirty || activeTab?.isDirty;

  const siblings = await getSiblings(config, true);

  // Check if there are no siblings (only current file)
  if (siblings.length <= 1) {
    return;
  }

  const currentFileName = path.basename(editor.document.uri.fsPath);
  const currentIndex = siblings.findIndex(
    (uri) => path.basename(uri.fsPath) === currentFileName,
  );

  // Check if the current file is not in the siblings list
  if (currentIndex === -1) {
    return;
  }

  // Calculate the next index
  const nextIndex = clampNextIndex(currentIndex, direction, siblings.length);

  const targetUri = siblings[nextIndex];

  await openSiblingAndManageTabs(
    config,
    targetUri,
    activeTab,
    currentUri,
    isDirty,
  );
};
