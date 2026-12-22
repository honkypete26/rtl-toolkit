/** "western" 0-9, "arabic" ٠-٩, "persian" ۰-۹ (also used for Dari, Pashto and Urdu). */
export type DigitSystem = "western" | "arabic" | "persian";

const ZERO: Record<DigitSystem, number> = { western: 0x30, arabic: 0x660, persian: 0x6f0 };

const DEFAULTS = new Map<string, DigitSystem>([
  ["ar", "arabic"],
  ["fa", "persian"],
  ["prs", "persian"],
  ["ps", "persian"],
  ["ur", "persian"],
]);

/** Convert every digit in the text. Everything else is left alone. */
export function convertDigits(text: string, to: DigitSystem): string {
  // The last four bits of each digit's character code are its value in all three systems.
  return text.replace(/[0-9٠-٩۰-۹]/g, (digit) =>
    String.fromCharCode(ZERO[to] + (digit.charCodeAt(0) & 0xf)),
  );
}

/** The usual digits for a language tag. Languages not listed above, Hebrew included, use western. */
export function defaultDigits(language: string): DigitSystem {
  return DEFAULTS.get(language.toLowerCase().split(/[-_]/)[0]) ?? "western";
}

/** Convert digits to the language's default, or to `digits` when given. */
export function localizeDigits(
  text: string,
  language: string,
  digits: DigitSystem = defaultDigits(language),
): string {
  return convertDigits(text, digits);
}
