import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH, args: ["--no-sandbox"] }
    : {},
);
try {
  for (const [width, height, level] of [
    [390, 844, "Difícil"],
    [768, 1024, "Normal"],
    [1440, 900, "Fácil"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto("http://localhost:4173");
    await page.waitForSelector(".mode");
    await page.waitForTimeout(600);
    await page.screenshot({ path: "/tmp/estantes-home" + width + ".png" });
    await page.getByText(level).tap();
    await page.waitForTimeout(800);
    await page.screenshot({ path: "/tmp/estantes-game" + width + ".png" });
    const read = () =>
      page.evaluate(() => JSON.parse(localStorage["estantes-v1"]).state.game);
    const {
      current: { path },
    } = await read();
    const slot = (i) => page.locator("#slot" + i);
    const [a, d] = path[0];
    await page.getByText("Pista").tap();
    await slot(d).tap();
    assert.equal((await read()).history.length, 1);
    await page.getByText("Deshacer").tap();
    const client =
      width !== 1440 ? await page.context().newCDPSession(page) : null;
    const center = async (i) => {
      const r = await slot(i).boundingBox();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    };
    const from = await center(a);
    const to = await center(d);
    const rack = await slot(d).locator("..").boundingBox();
    // Regression: the bottom edge is visually part of the shelf, outside
    // the old button hitbox. It should snap to the exact visible gap.
    const lip = { x: to.x, y: rack.y + rack.height - 2 };
    const start = async () => {
      if (client)
        await client.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [from],
        });
      else {
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
      }
    };
    const move = async (target) => {
      if (client)
        await client.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [target],
        });
      else await page.mouse.move(target.x, target.y, { steps: 10 });
    };
    const end = async () => {
      if (client)
        await client.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      else await page.mouse.up();
    };
    const cells = (await read()).current.board.flatMap((s) => s[0]);
    const occupied = cells.findIndex(
      (v, i) => v >= 0 && Math.floor(i / 3) !== Math.floor(a / 3),
    );
    await start();
    await move(await center(occupied));
    assert.equal(await page.locator(".drop-hover").count(), 0);
    await end();
    assert.equal((await read()).moves, 0);
    assert.equal(await page.locator(".drag-ghost,.drag-source").count(), 0);
    await start();
    await move(lip);
    await slot(d).and(page.locator(".drop-hover")).waitFor();
    await page.locator(".drag-ghost").waitFor();
    if (client) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchCancel",
        touchPoints: [],
      });
      assert.equal((await read()).moves, 0);
      assert.equal(await page.locator(".drag-ghost,.drag-source").count(), 0);
      await start();
      await move(lip);
    }
    await end();
    assert.equal((await read()).history.length, 1);
    // End the raw touch session before running the remaining UI and PWA
    // checks using Playwright mouse clicks. The touch input was tested above.
    await client?.detach();
    await page.getByText("Pausa").click();
    await page.getByText("Ajustes").click();
    await page.getByText("Música").click();
    await page.getByText("Volver").click();
    await page.getByText("Portada").click();
    await page.getByText("Continuar").click();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector(".rack");
    assert.equal((await read()).history.length, 1);
    for (const [a, d] of path.slice(1)) {
      await slot(a).click();
      await slot(d).click();
    }
    await page.getByText("¡Victoria!").waitFor();
    console.log(width, level, path.length);
    await page.getByText("Otra partida").click();
    assert.equal((await read()).level, level);
    assert.equal((await read()).moves, 0);
    assert.equal(errors.length, 0, errors.map(String).join("\n"));
    await page.close();
  }
} finally {
  await browser.close();
}
