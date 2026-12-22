import { expect, test } from "vitest";
import { detectDirection, isolateMixed, isRtlLanguage } from "../src/index.js";

test("knows right-to-left languages", () => {
  for (const tag of ["ar", "he", "ur", "fa", "fa-AF", "prs", "ps", "PS_AF", "ar-EG", "pa-Arab-PK"]) {
    expect(isRtlLanguage(tag), tag).toBe(true);
  }
  for (const tag of ["en", "tr", "ar-Latn", "", "arn"]) {
    expect(isRtlLanguage(tag), tag).toBe(false);
  }
  expect(isRtlLanguage("ar-u-nu-latn")).toBe(true);
});

test("every Pashto letter is right-to-left", () => {
  for (const letter of "ټډړږښګڼېۍ") expect(detectDirection(letter), letter).toBe("rtl");
});

test("uses the first letter", () => {
  expect(detectDirection("123 — سلام hello")).toBe("rtl");
  expect(detectDirection("hello سلام")).toBe("ltr");
  expect(detectDirection("שלום")).toBe("rtl");
  expect(detectDirection("ـسلام")).toBe("rtl");
});

test("text without letters is neutral", () => {
  for (const text of ["", "   ", "123", "۱۲۳", "+1 (202)", "🙂"]) {
    expect(detectDirection(text), text).toBe("neutral");
  }
});

test("skips isolated parts, as browsers do", () => {
  const sentence = "PDF دانلود شد";
  expect(detectDirection(sentence)).toBe("ltr");
  expect(detectDirection(isolateMixed(sentence))).toBe("rtl");
});
