import * as vscode from "vscode";
import * as path from "path";
import { Config } from "../interfaces/config.interface";

const filterFiles = (
  entries: [string, vscode.FileType][],
  parentDir: vscode.Uri,
  currentFileName: string,
  excludePatterns: string[],
  includeCurrent: boolean,
): vscode.Uri[] => {
  return entries
    .filter(([name, type]) => {
      if (type !== vscode.FileType.File) {
        return false;
      }
      if (!includeCurrent && name === currentFileName) {
        return false;
      }

      const isExcluded = excludePatterns.some((pattern) => {
        if (pattern.includes("*")) {
          const regex = new RegExp(
            "^" + pattern.replace(/\./g, "\\.").replace(/\*/g, ".*") + "$",
          );
          return regex.test(name);
        }
        return name === pattern || name.includes(pattern);
      });

      return !isExcluded;
    })
    .map(([name]) => vscode.Uri.joinPath(parentDir, name));
};

const sortFiles = (
  files: vscode.Uri[],
  currentFileName: string,
): vscode.Uri[] => {
  const currentBase = path.basename(
    currentFileName,
    path.extname(currentFileName),
  );
  const extOrder = [".ts", ".html", ".scss", ".css", ".spec.ts"];

  return [...files].sort((a, b) => {
    const nameA = path.basename(a.fsPath);
    const nameB = path.basename(b.fsPath);
    const extA = path.extname(nameA);
    const extB = path.extname(nameB);
    const baseA = path.basename(nameA, extA);
    const baseB = path.basename(nameB, extB);

    if (baseA === currentBase && baseB === currentBase) {
      const orderA = extOrder.indexOf(extA);
      const orderB = extOrder.indexOf(extB);
      if (orderA !== -1 && orderB !== -1) {
        return orderA - orderB;
      }
      if (orderA !== -1) {
        return -1;
      }
      if (orderB !== -1) {
        return 1;
      }
    }

    if (baseA === currentBase) {
      return -1;
    }
    if (baseB === currentBase) {
      return 1;
    }

    return nameA.localeCompare(nameB);
  });
};

export const getSiblings = async (
  config: Config,
  includeCurrentFile: boolean = false,
): Promise<vscode.Uri[]> => {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    return [];
  }

  const currentUri = editor.document.uri;
  const parentDir = vscode.Uri.joinPath(currentUri, "..");

  try {
    const entries = await vscode.workspace.fs.readDirectory(parentDir);
    const currentFileName = path.basename(currentUri.fsPath);

    const filteredUris = filterFiles(
      entries,
      parentDir,
      currentFileName,
      config.excludePatterns,
      includeCurrentFile,
    );
    return sortFiles(filteredUris, currentFileName);
  } catch (err) {
    console.error("Prox: Failed to read directory due to:", err);
    return [];
  }
};
