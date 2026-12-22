import { RTL_SCRIPTS } from "./direction.js";

const OPEN = { ltr: "\u2066", rtl: "\u2067", auto: "\u2068" };
const CLOSE = "\u2069";

/** Wrap one piece of text so it cannot disturb the order of the text around it. */
export function isolate(text: string, direction: "ltr" | "rtl" | "auto" = "auto"): string {
  return text === "" ? "" : OPEN[direction] + text + CLOSE;
}

const DIGIT = "[0-9٠-٩۰-۹]";
const NUMBER = `${DIGIT}+(?:[.,٫٬]${DIGIT}+)*`;
const NOT_AFTER_WORD = "(?<![\\p{L}\\p{M}\\p{N}])";

const DONE = "[\\u2066-\\u2068][^\\u2069]*\\u2069";

export const LINK = "(?:https?://|www\\.)(?:\\([^\\s()]*\\)|[^\\s،؛؟()])*(?<![.,:;!?\"'»\\]}])";

// A word, email, @name, file name, C++ and so on. Punctuation counts only when more word follows,
// so the full stop that ends the RTL sentence stays outside. A leading symbol does not count after
// a letter: the hyphen in "ال-PDF" belongs to the Arabic.
const LETTER = `(?![${RTL_SCRIPTS}])\\p{L}`;
const WORD_PART = `(?:${LETTER}|\\p{M}|${DIGIT}|[+#%*$€£¥])`;
const WORD =
  `(?:${NOT_AFTER_WORD}(?:[@#.$€£~/+-]?${DIGIT}[0-9٠-٩۰-۹._-]*|[@#.$€£~/+-]))?${LETTER}` +
  `(?:${WORD_PART}|[.,:;!?'’@&/\\\\_=~|-]+(?=${WORD_PART})|\\([^\\s()${RTL_SCRIPTS}]*\\))*`;
// Words next to each other form one phrase, along with numbers that follow, as in "iPhone 15 Pro".
// The Arabic comma ends a phrase, so "Word، Excel" stays a right-to-left list.
const PHRASE =
  `${WORD}(?:[^\\p{L}\\p{N}\\n،؛؟؋﷼₪\\u2066-\\u2069]{1,3}${WORD}|[ :#-]{1,2}${NUMBER})*`;

// ₪ ؋ ﷼ are left out on purpose: they already follow right-to-left order.
const CODE = "(?:AED|AFN|EGP|EUR|GBP|ILS|INR|IRR|KWD|PKR|QAR|SAR|TRY|USD)\\b";
const PRICE =
  `(?:(?<![\\p{L}\\p{M}])[-−+])?[$€£¥₹]\\s?${NUMBER}(?: ?${CODE})?` +
  `|(?<!${DIGIT})${NUMBER} ?(?:[$€£¥₹]|${CODE})`;

// At least 7 digits, and either three or more groups or a start of "+" or "0".
// shortcut: "1000 2000 3000" looks like a phone and "555-1234" does not; call isolate() for those.
const GROUP = `(?:${DIGIT}+|\\(${DIGIT}+\\))`;
const NEXT_GROUP = `[ ().\\-–/]{1,2}${DIGIT}+`;
const PHONE =
  `(?<!${DIGIT})(?=(?:[ +().\\-–/]{0,2}${DIGIT}){7})` +
  `(?:\\+?${GROUP}(?:${NEXT_GROUP}){2,}|(?:\\+${GROUP}|[0٠۰]${DIGIT}*|\\([0٠۰]${DIGIT}*\\))(?:${NEXT_GROUP})*)`;

const LTR_RUN = new RegExp([DONE, LINK, PHRASE, PRICE, PHONE].join("|"), "gu");

// Unicode orders groups of ٠-٩ right to left even inside a left-to-right isolate, which would turn
// a phone number around. A left-to-right mark (U+200E) after each group prevents that.
const ARABIC_DIGIT_GAP = /[٠-٩](?=[^\p{L}\p{N}]+[٠-٩])/gu;

/**
 * Isolate the left-to-right parts of a right-to-left sentence: English words, emails, links,
 * prices and phone numbers. For display only: the marks are invisible but stay in copied text.
 */
export function isolateMixed(text: string): string {
  return text.replace(LTR_RUN, (run) =>
    /^[\u2066-\u2068]/.test(run) ? run : isolate(run.replace(ARABIC_DIGIT_GAP, "$&\u200E"), "ltr"),
  );
}
