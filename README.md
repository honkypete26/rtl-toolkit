# rtl-toolkit

Small helpers for websites in right-to-left languages: Arabic, Hebrew, Urdu, Persian, Dari and Pashto.
Works with any framework or none, and has no dependencies.

> **Early version (0.1).** Names and behaviour may still change. Some translations in the demo have
> not been checked by native speakers yet. They are marked ⚑ on the page and listed under `check` in
> [`demo/translations.js`](demo/translations.js). Corrections are very welcome.

## What it does

| Problem | Helper |
|---|---|
| Show ۱۲۳ or ١٢٣ instead of 123, and back | `convertDigits`, `localizeDigits`, `defaultDigits` |
| `Number("۱۲٬۳۴۵٫۶۷")` gives `NaN` | `parseNumber` |
| Is this language, or this text, right-to-left? | `isRtlLanguage`, `detectDirection` |
| `+1 202 555 0143` appears as `0143 555 202 1+` in a sentence | `isolateMixed`, `isolate` |
| Margins on the wrong side, arrows pointing backwards | `rtl-toolkit/css` |

## Install

It is not on npm yet. Install it from GitHub:

```sh
npm install github:honkypete26/rtl-toolkit
```

## Examples

### Digits

```js
import { convertDigits, localizeDigits } from "rtl-toolkit";

localizeDigits("2026", "ps");               // "۲۰۲۶"
localizeDigits("2026", "ar");               // "٢٠٢٦"
localizeDigits("2026", "ar-AE", "western"); // "2026", your choice wins
convertDigits("۲۰۲۶", "western");           // "2026"
```

`localizeDigits` leaves emails and links alone, so `ali24@example.com` keeps working. `convertDigits`
changes every digit it finds.

**Phone numbers:** before you save or dial one, turn it back with `convertDigits(text, "western")`.
Phones and databases may not accept `+۱ ۲۰۲ ۵۵۵ ۰۱۴۳`.

Many Arabic websites, for example in the UAE and North Africa, use 0-9. Pass `"western"` there.

### Reading numbers

```js
import { parseNumber } from "rtl-toolkit";

parseNumber("۱۲٬۳۴۵٫۶۷"); // { ok: true, value: 12345.67 }
parseNumber("1,5");       // { ok: false, reason: "unclear-separators" }

parseNumber("1,23,456");                                // { ok: false, reason: "unclear-separators" }
parseNumber("1,23,456", { southAsianGrouping: true });  // { ok: true, value: 123456 }
```

`,` and `٬` separate thousands; `.` and `٫` start the decimals. So `1.234` is one and a bit, never
one thousand. Anything unclear is refused with a reason: `empty`, `invalid`, `unclear-separators`
or `too-many-digits` (more than 15, where JavaScript numbers stop being exact).

### Direction

```js
import { detectDirection, isRtlLanguage } from "rtl-toolkit";

isRtlLanguage("fa-AF");       // true
detectDirection("سلام");      // "rtl"
detectDirection("123");       // "neutral"
```

### Mixed text

```js
import { isolate, isolateMixed } from "rtl-toolkit";

element.textContent = isolateMixed("با شماره +1 202 555 0143 تماس بگیرید");
element.textContent = isolateMixed(localizeDigits(text, "prs")); // both: digits first, then order
element.textContent = `${isolate(userName)} وارد شد`; // a name in any language
```

This adds invisible Unicode marks. Use it only for text you show, not for text you save, search or
put in links, because the marks stay in copied text. It finds phones by their shape, so use
`isolate(text, "ltr")` yourself for short ones such as `555-1234`.

### CSS

```js
import "rtl-toolkit/css";
```

```html
<html lang="ps" dir="rtl">
  <button>دوام ورکړئ <svg class="rtk-flip rtk-ms">…</svg></button>
  <input type="tel" class="rtk-ltr-value">
```

| Class | Effect |
|---|---|
| `rtk-ms` `rtk-me` `rtk-ps` `rtk-pe` | Margin or padding at the start or end. Size: `--rtk-space` |
| `rtk-ms-auto` `rtk-me-auto` | Push to the other side |
| `rtk-text-start` `rtk-text-end` | Text alignment |
| `rtk-inset-start` `rtk-inset-end` | Position at the start or end |
| `rtk-border-start` `rtk-border-end` | Border on one side. Style: `--rtk-border` |
| `rtk-flip` | Mirror an arrow in RTL |
| `rtk-ltr-value` | Phone, email and date fields in an RTL form |

## Supported languages

| Language | Tags | Default digits |
|---|---|---|
| Arabic | `ar` | ٠١٢٣٤٥٦٧٨٩ |
| Hebrew | `he` | 0123456789 |
| Urdu | `ur` | ۰۱۲۳۴۵۶۷۸۹ |
| Persian | `fa` | ۰۱۲۳۴۵۶۷۸۹ |
| Dari | `prs`, `fa-AF` | ۰۱۲۳۴۵۶۷۸۹ |
| Pashto | `ps` | ۰۱۲۳۴۵۶۷۸۹ |

Tested in Chrome. It uses features found in Chrome 120, Safari 16.4 and Firefox 78, or newer.

## Demo

Download the repo and open `demo/index.html` in a browser. No server or install is needed.

## Roadmap

- **0.2:** Solar Hijri (Hijri Shamsi) date picker
- Translations checked by native speakers for all six languages
- Release on npm

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Fixing one translation is a great first contribution.

## Licence

[MIT](LICENSE)
