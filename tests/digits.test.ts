import { expect, test } from "vitest";
import { convertDigits, defaultDigits, localizeDigits } from "../src/index.js";

test("converts between all three digit systems", () => {
  const all = { western: "0123456789", arabic: "٠١٢٣٤٥٦٧٨٩", persian: "۰۱۲۳۴۵۶۷۸۹" } as const;
  for (const from of Object.values(all)) {
    for (const to of ["western", "arabic", "persian"] as const) {
      expect(convertDigits(from, to)).toBe(all[to]);
    }
  }
});

test("leaves letters, separators and empty text alone", () => {
  expect(convertDigits("", "persian")).toBe("");
  expect(convertDigits("ټډړږښګڼېۍ 12.5 A", "persian")).toBe("ټډړږښګڼېۍ ۱۲.۵ A");
});

test("picks a default by language", () => {
  expect(["ar", "fa", "fa-AF", "prs", "ps", "ur", "he", "en"].map(defaultDigits)).toEqual([
    "arabic", "persian", "persian", "persian", "persian", "persian", "western", "western",
  ]);
  expect(localizeDigits("2026", "PS_AF")).toBe("۲۰۲۶");
});

test("lets the developer override the default", () => {
  expect(localizeDigits("٢٠٢٦", "ar-AE", "western")).toBe("2026");
});
