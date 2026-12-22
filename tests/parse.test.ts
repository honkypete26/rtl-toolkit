import { expect, test } from "vitest";
import { parseNumber } from "../src/index.js";

test.each([
  ["۱۲٬۳۴۵٫۶۷", 12345.67],
  ["١٢٬٣٤٥٫٦٧", 12345.67],
  ["12,345.67", 12345.67],
  ["1,234,567", 1234567],
  ["۱۲۳۴۵", 12345],
  ["  ۷ ", 7],
  ["007", 7],
  ["0.05", 0.05],
  ["−۵٫۵", -5.5],
  ["+5", 5],
  ["999999999999999", 999999999999999],
])("reads %s", (text, value) => {
  expect(parseNumber(text)).toEqual({ ok: true, value });
});

test.each([
  ["", "empty"],
  ["   ", "empty"],
  ["\u200F", "empty"],
  ["ښه", "invalid"],
  ["۱۲ ۳۴", "invalid"],
  ["12abc", "invalid"],
  ["$5", "invalid"],
  ["1e5", "invalid"],
  ["Infinity", "invalid"],
  ["--5", "invalid"],
  ["-", "invalid"],
  // A direction mark in the middle can make the reader see a different number.
  ["12\u200F34", "invalid"],
  ["1,5", "unclear-separators"],
  ["12,34", "unclear-separators"],
  ["0,123", "unclear-separators"],
  ["1.234.567", "unclear-separators"],
  ["1.234,56", "unclear-separators"],
  ["1٬234,567", "unclear-separators"],
  ["1,2345", "unclear-separators"],
  ["5.", "unclear-separators"],
  ["1,23,456", "unclear-separators"],
  ["1234567890123456", "too-many-digits"],
])("refuses %j as %s", (text, reason) => {
  expect(parseNumber(text)).toEqual({ ok: false, reason });
});

test("refuses values that are not text", () => {
  expect(parseNumber(undefined as never)).toEqual({ ok: false, reason: "invalid" });
});

test("accepts South Asian grouping only when turned on", () => {
  const on = { southAsianGrouping: true };
  expect(parseNumber("1,23,456", on)).toEqual({ ok: true, value: 123456 });
  expect(parseNumber("۱۲٬۳۴٬۵۶۷٫۸۹", on)).toEqual({ ok: true, value: 1234567.89 });
  expect(parseNumber("1,234,567", on)).toEqual({ ok: true, value: 1234567 });
  for (const text of ["1,2,345", "12,34", "123,45,678", "0,12,345", "1,23٬456"]) {
    expect(parseNumber(text, on)).toEqual({ ok: false, reason: "unclear-separators" });
  }
});

test("reads back what the browser's own number formatter writes", () => {
  for (const language of ["ar-EG", "he", "ur", "fa", "fa-AF", "ps"]) {
    for (const value of [0, 7, -1234.5, 9876543.21]) {
      const text = new Intl.NumberFormat(language).format(value);
      expect(parseNumber(text), `${language} ${text}`).toEqual({ ok: true, value });
    }
  }
});

test("a very long input does not hang", () => {
  const start = performance.now();
  for (const middle of [" ", "1", ",", "1,", "-"]) parseNumber("1" + middle.repeat(50_000) + "x");
  expect(performance.now() - start).toBeLessThan(2000);
});
