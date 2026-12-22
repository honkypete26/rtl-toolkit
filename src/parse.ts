import { convertDigits } from "./digits.js";

export type ParseFailure = "empty" | "invalid" | "unclear-separators" | "too-many-digits";
export type ParseResult = { ok: true; value: number } | { ok: false; reason: ParseFailure };

export interface ParseOptions {
  /** Also accept South Asian grouping such as 1,23,456. Off by default. */
  southAsianGrouping?: boolean;
}

// Invisible direction marks. They come along when a number is pasted, and browsers add them around
// the minus sign. Between digits they are refused: the reader may be seeing another number.
const MARKS = "\\u061C\\u200E\\u200F\\u202A-\\u202E\\u2066-\\u2069";
const EDGES = new RegExp(`^[\\s${MARKS}]+|(?<![\\s${MARKS}])[\\s${MARKS}]+$|(?<=^[\\s${MARKS}]*[+\\-−])[${MARKS}]+`, "g");

// A grouped number never starts with 0, so "0,123" (a decimal in some countries) is refused.
// \1 makes every thousands separator in a number the same character.
const THOUSANDS = "[1-9]\\d{0,2}([,٬])\\d{3}(?:\\1\\d{3})*";
const SOUTH_ASIAN = "[1-9]\\d?([,٬])(?:\\d{2}\\2)*\\d{3}";
const DECIMALS = "(?:[.٫]\\d+)?";

const STANDARD = new RegExp(`^[+\\-−]?(?:${THOUSANDS}|\\d+)${DECIMALS}$`);
const WITH_SOUTH_ASIAN = new RegExp(`^[+\\-−]?(?:${THOUSANDS}|${SOUTH_ASIAN}|\\d+)${DECIMALS}$`);

const fail = (reason: ParseFailure): ParseResult => ({ ok: false, reason });

/**
 * Read a number typed with Western, Arabic or Persian digits.
 * "," and "٬" separate thousands; "." and "٫" start the decimals.
 */
export function parseNumber(text: string, options: ParseOptions = {}): ParseResult {
  if (typeof text !== "string") return fail("invalid");
  const number = convertDigits(text, "western").replace(EDGES, "");
  if (number === "") return fail("empty");

  if (!(options.southAsianGrouping ? WITH_SOUTH_ASIAN : STANDARD).test(number)) {
    const onlyDigitsAndSeparators = /^[+\-−]?[\d.,٫٬]+$/.test(number) && /\d/.test(number);
    return fail(onlyDigitsAndSeparators ? "unclear-separators" : "invalid");
  }

  const plain = number.replace(/[,٬]/g, "").replace("٫", ".").replace("−", "-");
  // JavaScript numbers are only exact up to 15 digits; beyond that the value could change.
  if (plain.replace(/\D/g, "").replace(/^0+/, "").length > 15) return fail("too-many-digits");
  return { ok: true, value: Number(plain) };
}
