import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { question, modes } from "../src/theory.js";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const url of [
    "http://localhost:5173/",
    pathToFileURL("dist/index.html").href,
  ]) {
    const p = await browser.newPage();
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e));
    await p.goto(url);
    const prompt = await p.locator(".prompt").innerText();
    const [root, high] = prompt.trim().split(/\s+/);
    const mode = modes.findIndex((m) => prompt.includes(m));
    const x = Array.from({ length: 72 }, (_, i) =>
      question(Math.floor(i / 6), mode, (i % 6) + 1),
    ).find((x) => x.root === root && x.high === high);
    assert.ok(x, prompt);
    await p.click(".listen");
    await p.getByRole("switch").click();
    assert.ok(!(await p.isVisible("aside")));
    await p.getByRole("switch").click();
    await p.getByRole("button", { name: "D 大调", exact: true }).click();
    assert.ok((await p.innerText(".keyline")).includes("F♯"));
    const pick = (k, v) =>
      p
        .locator("." + k)
        .getByRole("button", { name: v, exact: true })
        .click();
    const wrong = x.notes.find((n) => !x.scale.includes(n));
    await pick("scale", wrong);
    await p.waitForSelector(".incorrect");
    await pick("scale", wrong);
    for (const k of ["interval", "root", "suffix", "tones", "scale"])
      for (const v of [x[k]].flat()) await pick(k, v);
    await p.waitForSelector(".answer");
    assert.match(await p.innerText(".score"), /1/);
    await p.click("footer .primary");
    assert.equal(await p.locator(".correct").count(), 0);
    await p.click(".settings");
    await p.click("label");
    await p.click("dialog .primary");
    for (const width of [320, 390, 720, 860, 1081, 1366]) {
      await p.setViewportSize({ width, height: 800 });
      assert.ok(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      );
    }
    assert.deepEqual(errors, []);
    console.log(url, "passed");
  }
} finally {
  await browser.close();
}
