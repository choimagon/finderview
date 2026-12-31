import * as vscode from "vscode";
import { Locale, messages, normalizeLocale, translate } from "./i18nMessages";

export { Locale, locales, messages, normalizeLocale, translate } from "./i18nMessages";

/** Resolve the active UI locale from the `finderview.language` setting or VS Code. */
export function resolveLocale(): Locale {
  const configured = vscode.workspace
    .getConfiguration("finderview")
    .get<string>("language", "auto");
  if (configured && configured !== "auto") return normalizeLocale(configured);
  return normalizeLocale(vscode.env.language);
}

/** Translate using the active locale. */
export function t(
  key: string,
  vars?: Record<string, string | number>,
): string {
  return translate(resolveLocale(), key, vars);
}
