import bidiFactory from "bidi-js";
import { describe, expect, test } from "vitest";
import { isolate, isolateMixed } from "../src/index.js";

const bidi = bidiFactory();
const withoutMarks = (text: string) => text.replace(/[\u200E\u2066-\u2069]/g, "");

/** The characters from left to right as they appear on screen in a right-to-left paragraph. */
const onScreen = (text: string) =>
  withoutMarks(bidi.getReorderedString(text, bidi.getEmbeddingLevels(text, "rtl")));

/** Show isolated parts in square brackets. */
const marked = (text: string) => isolateMixed(text).replace(/\u2066/g, "[").replace(/\u2069/g, "]");

describe("what the reader sees", () => {
  test.each([
    ["phone, Dari", "با شماره +1 202 555 0143 تماس بگیرید", "+1 202 555 0143"],
    ["phone, Persian digits", "شماره ۰۲۰ ۷۹۴۶ ۰۹۵۸ است", "۰۲۰ ۷۹۴۶ ۰۹۵۸"],
    ["phone, Arabic digits", "الرقم ٠٢٠-٧٩٤٦-٠٩٥٨ متاح", "٠٢٠-٧٩٤٦-٠٩٥٨"],
    ["phone, area code", "اتصل (202) 555-0143 الآن", "(202) 555-0143"],
    ["phone with +, Arabic digits", "الرقم +١ ٢٠٢ ٥٥٥ ٠١٤٣ متاح", "+١ ٢٠٢ ٥٥٥ ٠١٤٣"],
    ["phone with +, Persian digits", "شمېره +۱ ۲۰۲ ۵۵۵ ۰۱۴۳ ده", "+۱ ۲۰۲ ۵۵۵ ۰۱۴۳"],
    ["price, Arabic digits", "السعر $١٢.٥٠ فقط", "$١٢.٥٠"],
    ["price, Persian digits", "بیه یې $۱۲.۵۰ ده", "$۱۲.۵۰"],
    ["price, Pashto", "بیه یې $12.50 ده", "$12.50"],
    ["price, code after", "قیمت 1,234.50 USD ہے", "1,234.50 USD"],
    ["symbol at the end", "زبان C++ است", "C++"],
    ["file name", "ملف .NET جديد", ".NET"],
    ["link", "به https://example.com/a/ بروید", "https://example.com/a/"],
    ["date with hyphens", "التاريخ 2026-12-22 مناسب", "2026-12-22"],
    ["date, Arabic digits", "التاريخ ٢٠٢٦-١٢-٢٢ مناسب", "٢٠٢٦-١٢-٢٢"],
  ])("%s", (_name, sentence, part) => {
    expect(onScreen(sentence), "should be broken before").not.toContain(part);
    expect(onScreen(isolateMixed(sentence))).toContain(part);
  });

  test("an email and a phrase stay whole", () => {
    expect(onScreen(isolateMixed("ایمیل: help@example.com."))).toContain("help@example.com");
    expect(onScreen(isolateMixed("السعر AED 500 فقط"))).toContain("AED 500");
    expect(onScreen(isolateMixed("گوشی iPhone 15 Pro جدید"))).toContain("iPhone 15 Pro");
  });

  test("a list with Arabic commas reads right to left", () => {
    expect(onScreen(isolateMixed("Word، Excel، PowerPoint"))).toBe("PowerPoint ،Excel ،Word");
  });
});

describe("what gets isolated", () => {
  test.each([
    ["ends before the full stop", "ولیکئ help@example.com.", "ولیکئ [help@example.com]."],
    ["keeps a price apart from a word", "Express $12.50 است", "[Express] [$12.50] است"],
    ["leaves the Arabic hyphen outside", "ال-PDF", "ال-[PDF]"],
    ["leaves the Persian hyphen outside", "PDF-های", "[PDF]-های"],
    ["keeps brackets balanced", "(0201234567) او (PDF)", "[(0201234567)] او ([PDF])"],
    ["link with brackets", "(https://example.com/a_(b))", "([https://example.com/a_(b)])"],
    ["link before an Arabic comma", "https://example.com، سپس", "[https://example.com]، سپس"],
    ["plain numbers stay", "۲۵ کتاب او 1990-2000", "۲۵ کتاب او 1990-2000"],
    ["a number before a word stays", "5 PDF", "5 [PDF]"],
    ["local currency signs stay", "۵۰۰ ؋ او 100 ₪", "۵۰۰ ؋ او 100 ₪"],
    ["Pashto letters stay", "ټ ډ ړ ږ ښ ګ ڼ ې ۍ", "ټ ډ ړ ږ ښ ګ ڼ ې ۍ"],
    ["vowel marks and stretch marks stay", "مُحَمَّد ســـلام", "مُحَمَّد ســـلام"],
    ["empty text", "", ""],
  ])("%s", (_name, text, expected) => {
    expect(marked(text)).toBe(expected);
  });

  test("running it twice changes nothing, and the text itself is never changed", () => {
    const text = "د Express لېږد $12.50 دی، +1 202 555 0143 یا help@example.com.";
    const once = isolateMixed(text);
    expect(isolateMixed(once)).toBe(once);
    expect(withoutMarks(once)).toBe(text);
  });
});

test("long input does not hang", () => {
  const start = performance.now();
  for (const piece of ["1", "a", "1 ", "a.", "+1(", "www.(", "ښ1-", "$"]) {
    isolateMixed(piece.repeat(20_000 / piece.length));
  }
  expect(performance.now() - start).toBeLessThan(3000);
});

test("isolate wraps one piece in the direction asked for", () => {
  expect(isolate("x")).toBe("\u2068x\u2069");
  expect(isolate("x", "ltr")).toBe("\u2066x\u2069");
  expect(isolate("ښ", "rtl")).toBe("\u2067ښ\u2069");
  expect(isolate("")).toBe("");
});
