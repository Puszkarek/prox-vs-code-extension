import * as vscode from "vscode";
import { Config } from "../interfaces/config.interface";

export const getConfig = (): Config => {
  const config = vscode.workspace.getConfiguration("prox");

  return {
    excludePatterns: config.get<string[]>("excludePatterns", []),
    blacklist: config.get<string[]>("blacklist", []),
    openNewTabAsPreview: config.get<boolean>("openNewTabAsPreview", false),
    closeCurrentTab: config.get<boolean>("closeCurrentTab", false),
  };
};
