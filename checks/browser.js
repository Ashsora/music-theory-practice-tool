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
    assert.equal(await p.locator(".prompt").count(), 0);
    await p.click(".launch button");
    const prompt = await p.locator(".prompt").innerText();
    const [root, high] = prompt.trim().split(/\s+/);
    const mode = modes.findIndex((m) => prompt.includes(m));
    const x = Array.from({ length: 72 }, (_, i) =>
      question(Math.floor(i / 6), mode, (i % 6) + 1),
    ).find((x) => x.root === root && x.high === high);
    assert.ok(x, prompt);
    await p.click(".listen");
    const before = await p.locator("article").boundingBox();
    await p.getByRole("switch").click();
    assert.ok(!(await p.isVisible(".wheel")));
    assert.deepEqual(await p.locator("article").boundingBox(), before);
    assert.ok(await p.isVisible(".guide"));
    await p.getByRole("switch").click();
    await p.getByRole("button", { name: "D 大调", exact: true }).click();
    assert.ok((await p.innerText(".keyline")).includes("F♯"));
    assert.equal(
      await p
        .locator(".wheel [aria-pressed=true]")
        .evaluate((el) => getComputedStyle(el).outlineStyle),
      "none",
    );
    for (const tip of await p.locator(".help button").all()) {
      await tip.click();
      await p.waitForSelector("[role=tooltip]:visible");
      await p.keyboard.press("Escape");
      assert.equal(await p.locator("[role=tooltip]:visible").count(), 0);
    }
    const input = p.getByRole("combobox");
    await input.click();
    await input.fill("b5");
    await p
      .getByRole("option", { name: x.root + "min7♭5", exact: true })
      .click();
    assert.equal(await input.inputValue(), "min7♭5");
    await p.click(".reset");
    assert.equal(await input.inputValue(), "");
    await input.click();
    await input.fill(x.suffix);
    await input.press("Enter");
    assert.equal(await input.inputValue(), x.suffix);
    const pick = (k, v) =>
      p
        .locator("." + k)
        .getByRole("button", { name: v, exact: true })
        .click();
    const wrong = x.notes.find((n) => !x.scale.includes(n));
    await pick("scale", wrong);
    await p.waitForSelector(".incorrect");
    await pick("scale", wrong);
    for (const k of ["interval", "tones", "scale"])
      for (const v of [x[k]].flat()) await pick(k, v);
    await p.waitForSelector(".actions .ok");
    assert.match(await p.innerText(".score"), /1/);
    await p.click(".actions .primary");
    assert.equal(await p.locator(".correct").count(), 0);
    await p.click(".settings");
    await p.click("dialog[open] .range h2 button");
    await p.click("dialog[open] .primary");
    await p.click(".actions .primary");
    assert.match(await p.innerText(".mode"), /Ionian/);
    await p.click(".reveal");
    await p.waitForSelector(".answer[open]");
    await p.click(".answer .primary");
    for (const width of [320, 390, 720, 860, 1081, 1366]) {
      await p.setViewportSize({ width, height: 800 });
      assert.ok(
        await p.evaluate(() => {
          const hero = document.querySelector(".hero").getBoundingClientRect();
          const prompt = document
            .querySelector(".prompt")
            .getBoundingClientRect();
          return (
            prompt.bottom <= hero.bottom &&
            document.querySelector(".mode").getBoundingClientRect().right <=
              hero.right
          );
        }),
        String(width),
      );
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
