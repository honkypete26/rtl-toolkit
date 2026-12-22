# Contributing

Thank you for helping. You do not need to be a programmer to fix a translation.

## Fix a translation

1. Open [`demo/translations.js`](demo/translations.js) and find your language.
2. Correct the text. If a text is already right, leave it.
3. Remove its name from the `check` list, so the ⚑ mark disappears.
4. Open a pull request and say that you speak the language.

You can also open a "Translation correction" issue and we will make the change.

## Change the code

You need Node.js 22.18 or newer.

```sh
npm install
npm test          # builds, then runs all tests
npm run typecheck
```

- Add a test for every fix. For mixed text, test what the reader sees: see `tests/isolate.test.ts`.
- `demo/rtl-toolkit.iife.js` is made by the build. Do not edit it, but do commit it when it changes.
- Keep it small. No runtime dependencies. For a new feature, open an issue first.
- Add a line to [CHANGELOG.md](CHANGELOG.md).
