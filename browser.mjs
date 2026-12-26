import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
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
    page.on("pageerror", console.error);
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
    if (width === 390) {
      const client = await page.context().newCDPSession(page);
      const center = async (i) => {
        const r = await slot(i).boundingBox();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      };
      const from = await center(a),
        to = await center(d);
      await client.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [from],
      });
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [to],
      });
      await client.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else await slot(a).dragTo(slot(d), { steps: 10 });
    assert.equal((await read()).history.length, 1);
    await page.getByText("Pausa").tap();
    await page.getByText("Ajustes").tap();
    await page.getByText("Música").tap();
    await page.getByText("Volver").tap();
    await page.getByText("Portada").tap();
    await page.getByText("Continuar").tap();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector(".rack");
    assert.equal((await read()).history.length, 1);
    for (const [a, d] of path.slice(1)) {
      await slot(a).tap();
      await slot(d).tap();
    }
    await page.getByText("¡Victoria!").waitFor();
    console.log(width, level, path.length);
    await page.getByText("Otra partida").tap();
    assert.equal((await read()).level, level);
    assert.equal((await read()).moves, 0);
    await page.close();
  }
} finally {
  await browser.close();
}
