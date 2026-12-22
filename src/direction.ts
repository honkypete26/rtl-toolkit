export type Direction = "rtl" | "ltr" | "neutral";

/** Scripts written right to left, as a fragment for use inside a regex character class. */
// Script_Extensions, not Script: the Arabic stretch mark "ـ" is shared between scripts.
export const RTL_SCRIPTS =
  "\\p{scx=Arabic}\\p{scx=Hebrew}\\p{scx=Syriac}\\p{scx=Thaana}\\p{scx=Nko}\\p{scx=Adlam}";

const RTL_LANGUAGES = new Set([
  "ar", "he", "iw", "ur", "fa", "prs", "ps",
  "ckb", "dv", "sd", "ug", "yi",
]);
const RTL_SCRIPT_CODES = new Set(["arab", "hebr", "syrc", "thaa", "nkoo", "adlm"]);

/** `isRtlLanguage("fa-AF")` is true. A script in the tag wins: `"ar-Latn"` is false. */
export function isRtlLanguage(language: string): boolean {
  const [primary, second = ""] = language.toLowerCase().split(/[-_]/);
  if (/^[a-z]{4}$/.test(second)) return RTL_SCRIPT_CODES.has(second);
  return RTL_LANGUAGES.has(primary);
}

const LETTER = /\p{L}/u;
const RTL_CHARACTER = new RegExp(`[${RTL_SCRIPTS}]`, "u");

/**
 * Direction of the first letter, the same rule browsers use for `dir="auto"`.
 * Text with no letters (empty, digits, punctuation) is "neutral".
 */
export function detectDirection(text: string): Direction {
  let isolateDepth = 0;
  for (const character of text) {
    if (/[\u2066-\u2068]/.test(character)) isolateDepth++;
    else if (character === "\u2069") isolateDepth = Math.max(0, isolateDepth - 1);
    else if (isolateDepth === 0 && LETTER.test(character)) {
      return RTL_CHARACTER.test(character) ? "rtl" : "ltr";
    }
  }
  return "neutral";
}
