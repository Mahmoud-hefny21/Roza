import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";

const browser = await chromium.launch({
  channel:
    process.env.BROWSER_CHANNEL ||
    (process.platform === "win32" ? "msedge" : undefined),
});
const errors = [];
async function server(password, run) {
  const port = password ? 3892 : 3891;
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-p",
      String(port),
      "-H",
      "127.0.0.1",
    ],
    {
      env: { ...process.env, STORY_PASSWORD: password },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  try {
    await new Promise((res, rej) => {
      child.stdout.on("data", (d) => {
        if (/ready/i.test(d.toString())) res();
      });
      child.on("exit", rej);
    });
    await run("http://localhost:" + port);
  } finally {
    child.kill();
  }
}
async function page(url, width, height, reduced = false) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const p = await context.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.goto(url);
  await p.waitForLoadState("networkidle");
  return p;
}
async function audit(p) {
  const { violations } = await new AxeBuilder({ page: p }).analyze();
  for (const v of violations)
    errors.push([v.id, v.nodes.slice(0, 3).map((n) => n.target)]);
}
try {
  await server("", async (url) => {
    for (const [width, height] of [
      [1440, 900],
      [320, 568],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [844, 390],
    ]) {
      const reduced = width !== 1440 && width !== 390;
      const p = await page(url, width, height, reduced);
      const snow = p.locator("canvas.snowfall");
      assert.equal(await snow.isVisible(), !reduced);
      const surface = await snow.elementHandle();
      if (!reduced) {
        const pixels = () => snow.evaluate((canvas) => canvas.toDataURL());
        assert(
          await snow.evaluate((canvas) => {
            const rect = canvas.getBoundingClientRect();
            return (
              getComputedStyle(canvas).pointerEvents === "none" &&
              rect.width === innerWidth &&
              rect.height === innerHeight
            );
          }),
        );
        const first = await pixels();
        await p.waitForFunction(
          ({ canvas, first }) => canvas.toDataURL() !== first,
          { canvas: surface, first },
          { polling: 150 },
        );
        await p.emulateMedia({ reducedMotion: "reduce" });
        await snow.waitFor({ state: "hidden" });
        await p.emulateMedia({ reducedMotion: "no-preference" });
        await snow.waitFor({ state: "visible" });
      }
      const el = (x) => p.locator(x);
      const click = async (x) => el(x).first().click();
      const close = async () => {
        await p.keyboard.press("Escape");
        await el("dialog").waitFor({ state: "detached" });
      };
      if (width === 1440) {
        await audit(p);
        assert(await el("audio").evaluate((a) => a.paused));
        assert.equal(await el("nav,.player,audio[controls]").count(), 0);
      }
      await click(".heartKey");
      await el(".hiddenNote").waitFor();
      await click(".heartKey");
      await click(".cta");
      await el("#Beginning").waitFor();
      await p.waitForFunction(
        () => document.querySelector("audio")?.currentTime > 0,
      );
      assert(
        await el("audio").evaluate((a) => a.loop && !a.paused && a.hidden),
      );
      assert.equal(await el("nav,.player").count(), 0);
      assert.equal(await el("section").count(), 2);
      assert.equal(await el(".backCover,.continueStory").count(), 0);
      await click(".down");
      await click(".envelope");
      await el("dialog").waitFor();
      assert.equal(await el("#Tree").count(), 0);
      assert.equal(await el("dialog .paper button:not(.letterScrollHint)").count(), 0);
      if (width === 1440)
        await el("dialog .paper h3").nth(1).waitFor({ timeout: 15000 });
      if (width === 390) {
        await click(".close");
        await el("dialog").waitFor({ state: "detached" });
      } else await close();
      // The rest of the story stays locked until every photo is on the tree.
      assert.equal(await el("section").count(), 3);
      await click(".continueStory");
      await p.waitForFunction(
        () =>
          Math.abs(
            document.querySelector("#Tree").getBoundingClientRect().top,
          ) < 2,
      );

      assert.equal(await el(".miniPhoto").count(),7)
      assert.equal(await el(".bauble").count(),0)
      const center=async selector=>{const r=await el(selector).first().boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
      // On short screens the memory box sits below the fold; bring it up like a user would before dragging.
      await el(".miniPhoto").first().evaluate((e) => e.scrollIntoView({ block: "nearest", behavior: "instant" }))
      await p.mouse.move(...await center(".miniPhoto"))
      await p.mouse.down()
      await p.mouse.move(...await center(".socket"),{steps:8})
      await p.mouse.up()
      await el(".bauble").first().waitFor()
      assert.equal(await el(".miniPhoto").count(),6)
      await el(".resetTree").press("Enter")
      for(let j=0;j<7;j++){
        await el(".miniPhoto").first().press("Enter")
        await el(".socket").first().press("Enter")
      }
      assert.equal(await el(".bauble").count(),7)
      assert.equal(await el(".miniPhoto").count(),0)
      // Memories unlock the rest only after every album photo has been viewed.
      assert.equal(await el("section").count(), 4)
      const prints = await el(".print").count()
      await el(".print").first().press("Enter")
      await el("dialog").waitFor()
      for (let j = 1; j < prints; j++) await p.keyboard.press("ArrowRight")
      await close()
      assert.equal(await el("section").count(), 8)
      if (width === 390) {
        await el(".albumControls").evaluate((e) =>
          e.scrollIntoView({ behavior: "instant", block: "center" }),
        );
        await click('[aria-label="Next print"]');
        await p.waitForFunction(() =>
          document
            .querySelector(".albumControls span")
            .textContent.startsWith("2"),
        );
        await click('[aria-label="Previous print"]');
        await p.waitForFunction(() =>
          document
            .querySelector(".albumControls span")
            .textContent.startsWith("1"),
        );
      }
      assert(await surface.evaluate((canvas) => canvas.isConnected));
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert(
        await el("section").evaluateAll((els) =>
          els.every((el) => el.scrollWidth <= innerWidth + 1),
        ),
        "section overflow " + width,
      );
      if (width === 1440 || width === 320) {
        await el(".treeStar").press("Enter");
        await el("dialog .giftNote").waitFor();
        await close();
        for (const selector of [
          ".bauble",
          ".print",
          ".events button",
          ".boxes button",
          ".lastPhoto",
        ]) {
          const list = el(selector);
          for (let i = 0; i < (await list.count()); i++) {
            const btn = list.nth(i);
            await btn.evaluate((e) =>
              e.scrollIntoView({ behavior: "instant", block: "center" }),
            );
            await btn.press("Enter");
            await el("dialog").waitFor();
            if (selector === ".boxes button")
              assert.equal(
                await el("dialog h3").textContent(),
                await btn.textContent(),
              );
            else {
              await el("dialog img").evaluate((e) => e.decode());
              if (selector !== ".lastPhoto") {
                await p.keyboard.press("ArrowRight");
                await click('dialog [aria-label="Previous photo"]');
              }
            }
            if (i % 2) await close();
            else {
              await click(".close");
              await el("dialog").waitFor({ state: "detached" });
            }
          }
        }
        await el(".extraGift").press("Enter");
        await el("dialog .giftNote").waitFor();
        await close();
        for (const summary of await el("summary").all()) {
          await summary.press("Enter");
          assert(await summary.evaluate((e) => e.parentElement.open));
          await summary.press("Enter");
        }
        await el("#Together .textLink").press("Enter");
        assert.equal(await el(".clock span").count(), 1);
        await el("#Together .textLink").press("Enter");
        assert.equal(await el(".clock span").count(), 4);
        await el(".wishButton").press("Enter");
        await el(".wishText").waitFor();
        await el(".wishButton").press("Enter");
        await el(".wishText").waitFor({ state: "detached" });
        await el("section img").evaluateAll((images) =>
          Promise.all(
            images.map((i) => {
              i.loading = "eager";
              return i.decode();
            }),
          ),
        );
        const before = await el(".clock").textContent();
        await p.waitForTimeout(1100);
        assert.notEqual(before, await el(".clock").textContent());
        await audit(p);
        await click("#Finale a");
        await p.waitForFunction(
          () =>
            Math.abs(
              document.querySelector("#Beginning").getBoundingClientRect().top,
            ) < 2,
        );
        assert(
          await el("audio").evaluate((a) => !a.paused && a.currentTime > 1),
        );
      } else {
        // The tree sways continuously. Hit-test a real pointer at the ornament's current center.
        const ornament = el(".bauble").first();
        await ornament.evaluate((node) =>
          node.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        const box = await ornament.boundingBox();
        await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await el("dialog").waitFor();
        await close();
      }
      console.log("Passed layout and interaction checks at", width, height);
      await p.context().close();
    }
  });
  const pass = randomUUID();
  await server(pass, async (url) => {
    const p = await page(url, 390, 844);
    assert(!(await p.locator("audio").count()));
    assert(!(await p.content()).includes(pass));
    assert.equal(await p.locator("input").count(), 0);
    await p.click(".cta");
    await p.click(".leaveGate");
    await p.waitForSelector(".gate", { state: "detached" });
    await p.click(".cta");
    await p.click(".gate summary");
    await p.click(".keyField button");
    assert.equal(await p.locator("input").getAttribute("type"), "text");
    await p.click(".keyField button");
    await audit(p);
    for (let i = 0; i < 10; i++) {
      await p.fill("input", "wrong" + i);
      await p.press("input", "Enter");
      await p.waitForFunction(() =>
        document.querySelector(".unlock")?.textContent.includes("Try again"),
      );
      assert.equal(await p.locator("#Beginning").count(), 0);
    }
    await p.fill("input", pass);
    await p.click(".unlock");
    await p.waitForSelector("#Beginning");
    await p.waitForFunction(
      () => document.querySelector("audio")?.currentTime > 0,
    );
    // A correct password is remembered: after a reload the story opens without the gate.
    const cookie = (await p.context().cookies()).find(
      (c) => c.name === "story_unlocked",
    );
    assert(cookie?.httpOnly && !cookie.value.includes(pass));
    await p.reload();
    await p.click(".cta");
    await p.waitForSelector("#Beginning");
    assert.equal(await p.locator(".gate").count(), 0);
    console.log("Passed locked, invalid, valid and returning session checks");
  });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
