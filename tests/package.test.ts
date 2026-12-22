import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";

// Loads the built files by package name, the way an app would. `npm test` builds them first.
const run = (type: string, code: string) =>
  execFileSync(process.execPath, [`--input-type=${type}`, "-e", code], { encoding: "utf8" }).trim();

test("works with import", () => {
  const code = `import { convertDigits } from "rtl-toolkit"; console.log(convertDigits("1", "persian"))`;
  expect(run("module", code)).toBe("۱");
});

test("works with require", () => {
  const code = `console.log(require("rtl-toolkit").convertDigits("1", "persian"))`;
  expect(run("commonjs", code)).toBe("۱");
});

test("the CSS file can be found by name", () => {
  expect(run("commonjs", `console.log(require.resolve("rtl-toolkit/css"))`)).toMatch(/rtl-toolkit\.css$/);
});
