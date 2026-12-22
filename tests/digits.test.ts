import { describe, expect, test } from "vitest";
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

describe("localizeDigits leaves emails and links alone", () => {
  test.each([
    ["ps", "24 پوښتنې ali24@example.com ته ولېږئ.", "۲۴ پوښتنې ali24@example.com ته ولېږئ."],
    ["ps", "https://example.com/p/24?id=7 په 24 ساعتونو کې", "https://example.com/p/24?id=7 په ۲۴ ساعتونو کې"],
    ["prs", "به ali24@example.com تا ساعت 10 بنویسید", "به ali24@example.com تا ساعت ۱۰ بنویسید"],
    ["fa-AF", "در www.example24.com، 5 فورم است", "در www.example24.com، ۵ فورم است"],
    ["ar", "راسل ali24@example.com قبل 22/12", "راسل ali24@example.com قبل ٢٢/١٢"],
    ["ar", "(https://example.com/a_(2)) و 3 أخرى", "(https://example.com/a_(2)) و ٣ أخرى"],
  ])("%s: %s", (language, text, expected) => {
    expect(localizeDigits(text, language)).toBe(expected);
  });

  test("other shapes of address", () => {
    const text = "a.b-1+tag2@mail3.example.co.uk علی24@example.com example24.com/a5 example.com:8080 http://10.0.0.1/7";
    expect(localizeDigits(text, "ps")).toBe(text);
    expect(localizeDigits("ایمیل:ali24@example.com.", "prs")).toBe("ایمیل:ali24@example.com.");
  });

  test("ordinary numbers next to dots and @ still change", () => {
    expect(localizeDigits("$12.50، 3@2.50، v2.0، 5.سلام", "ps")).toBe("$۱۲.۵۰، ۳@۲.۵۰، v۲.۰، ۵.سلام");
  });

  test("convertDigits still converts everything", () => {
    expect(convertDigits("+۱ ۲۰۲ ۵۵۵ ۰۱۴۳", "western")).toBe("+1 202 555 0143");
    expect(convertDigits("ali24", "persian")).toBe("ali۲۴");
  });

  test("long input does not hang", () => {
    const start = performance.now();
    for (const piece of ["a", "a.", "1.", "a@", "a@a.", "www.(", "a/", "سلام"]) {
      localizeDigits(piece.repeat(20_000 / piece.length), "ps");
    }
    expect(performance.now() - start).toBeLessThan(3000);
  });
});
