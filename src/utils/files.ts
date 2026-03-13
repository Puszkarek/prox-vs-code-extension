import * as vscode from "vscode";
import * as path from "path";
import { Config } from "../interfaces/config.interface";

const filterFiles = (
  entries: [string, vscode.FileType][],
  parentDir: vscode.Uri,
  currentFileName: string,
  excludePatterns: string[],
  blacklist: string[],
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

      if (isExcluded) {
        return false;
      }

      const isBlacklisted = blacklist.some((pattern) => {
        try {
          const regex = new RegExp(pattern);
          return regex.test(name);
        } catch (err) {
          console.error(`Prox: Invalid blacklist regex "${pattern}":`, err);
          return false;
        }
      });

      return !isBlacklisted;
    })
    .map(([name]) => vscode.Uri.joinPath(parentDir, name));
};

const sortFiles = (files: vscode.Uri[]): vscode.Uri[] => {
  return [...files].sort((a, b) => {
    return path.basename(a.fsPath).localeCompare(path.basename(b.fsPath), undefined, {
      numeric: true,
      sensitivity: "base",
    });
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
      config.blacklist,
      includeCurrentFile,
    );
    return sortFiles(filteredUris);
  } catch (err) {
    console.error("Prox: Failed to read directory due to:", err);
    return [];
  }
};
