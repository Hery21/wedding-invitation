// Drives the real page in a browser, served from a sub-folder as on GitHub Pages.
const { after, before, describe, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const fakeSheets = require("./fake-sheets");

const ROOT = path.join(__dirname, "..");
const BASE = "/wedding-invitation/";
const SHEETS = "https://sheets.test/exec";
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml" };

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const file = path.join(ROOT, pathname.slice(BASE.length) || "index.html");
  if (!pathname.startsWith(BASE) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  res.end(fs.readFileSync(file));
});

let browser;
before(async () => {
  await new Promise((done) => server.listen(0, done));
  browser = await chromium.launch();
});
after(async () => {
  await browser.close();
  server.close();
});

/** Opens the page in its own browser context. `config` is merged over js/config.js. */
async function visit({ query = "", config = {}, sheets, opened = true } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await context.route(/fonts\.g/, (route) => route.fulfill({ body: "", contentType: "text/css" })); // stay offline
  await context.route(SHEETS + "*", (route) => {
    const req = route.request();
    const body = req.method() === "POST" ? sheets.rawPost(req.postData()) : sheets.rawGet();
    return route.fulfill({ body, headers: { "access-control-allow-origin": "*" } });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.problems = [];
  page.on("pageerror", (e) => page.problems.push(e.message));
  page.on("response", (r) => r.status() >= 400 && page.problems.push(`${r.status()} ${r.url()}`));
  await page.addInitScript((extra) => {
    let merged;
    Object.defineProperty(window, "WEDDING", { get: () => merged, set: (v) => (merged = { ...v, ...extra }) });
  }, { sheetsUrl: sheets ? SHEETS : "", ...config });
  await page.goto(`http://localhost:${server.address().port}${BASE}${query}`);
  if (opened) {
    await page.click("#open");
    await page.locator("#cover").waitFor({ state: "detached" });
  }
  return page;
}

const seeText = (locator, text) => locator.filter({ hasText: text }).waitFor();

async function sendWish(page, message) {
  await page.fill("#wish-form [name=name]", "Ani");
  await page.fill("#wish-form textarea", message);
  await page.click("#wish-form [type=submit]");
}

describe("page", { concurrency: 4 }, () => {
  test("loads from a sub-folder without errors", async () => {
    const page = await visit();
    await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
    await page.waitForLoadState("networkidle");
    assert.deepEqual(page.problems, []);
  });

  test("shows the guest name as text, never as HTML", async () => {
    const page = await visit({ query: "?to=<img src=x>Ani", opened: false });
    assert.equal(await page.textContent("#guest-name"), "<img src=x>Ani");
    assert.equal(await page.inputValue("#rsvp-form [name=name]"), "<img src=x>Ani");
  });

  test("keeps the invitation locked until it is opened", async () => {
    const page = await visit({ opened: false });
    const locked = () => page.evaluate(() => document.querySelector("main").inert);
    assert.equal(await locked(), true);
    await page.click("#open");
    assert.equal(await locked(), false);
  });

  test("fits a small phone without sideways scrolling", async () => {
    const page = await visit();
    await page.setViewportSize({ width: 320, height: 568 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  });

  test("saves an RSVP", async () => {
    const sheets = fakeSheets();
    const page = await visit({ sheets });
    await page.fill("#rsvp-form [name=name]", "Ani");
    await page.fill("#rsvp-form [name=phone]", "0812 3456");
    await page.check("#rsvp-form [value=Yes]");
    await page.selectOption("#rsvp-form [name=guests]", "2");
    await page.click("#rsvp-form [type=submit]");
    await seeText(page.locator("#rsvp-form .status"), "Thank you!");
    assert.deepEqual(sheets.tabs.RSVP.rows[1].slice(1), ["Ani", "0812 3456", "", "Yes", 2]);
  });

  test("saves a wish and shows it straight away, as text", async () => {
    const sheets = fakeSheets();
    const page = await visit({ sheets });
    await sendWish(page, "<b>Selamat</b>");
    await seeText(page.locator(".wish p"), "<b>Selamat</b>");
    assert.equal(sheets.tabs.Wishes.rows.length, 2);
  });

  test("says so when a wish could not be sent, and keeps the text", async () => {
    const page = await visit({ sheets: { rawGet: () => "{}", rawPost: () => "Server error" } });
    await sendWish(page, "Selamat");
    await seeText(page.locator("#wish-form .status"), "Sorry");
    assert.equal(await page.inputValue("#wish-form textarea"), "Selamat");
  });

  test("admits that nothing is saved before Google Sheets is connected", async () => {
    const page = await visit();
    await sendWish(page, "Selamat");
    await seeText(page.locator("#wish-form .status"), "nothing was saved");
  });

  test("shows five wishes at a time", async () => {
    const sheets = fakeSheets();
    for (let i = 0; i < 6; i++) sheets.post({ type: "wish", name: "Guest " + i, message: "Hi" });
    const page = await visit({ sheets });
    await seeText(page.locator(".wish"), "Guest 5");
    assert.equal(await page.locator(".wish").count(), 5);
    await page.click("#wishes-more");
    assert.equal(await page.locator(".wish").count(), 6);
  });

  test("copies an account number without spaces", async () => {
    const accounts = [{ bank: "BCA", number: "012 345", holder: "Ani" }];
    const page = await visit({ config: { gift: { accounts } } });
    await page.click("#gift-open");
    await page.click("text=Copy number");
    await seeText(page.locator("#gift-dialog .btn"), "Copied");
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "012345");
  });

  test("accepts an Instagram name written with or without @", async () => {
    const person = { nickname: "Ani", fullName: "Ani", father: "A", mother: "B" };
    const page = await visit({
      config: { bride: { ...person, instagram: "@ani" }, groom: { ...person, instagram: "budi" } },
    });
    const links = await page.$$eval(".person-text a", (all) => all.map((a) => [a.textContent, a.href]));
    assert.deepEqual(links, [
      ["@ani", "https://instagram.com/ani"],
      ["@budi", "https://instagram.com/budi"],
    ]);
  });

  test("moves through the gallery with the keyboard", async () => {
    const page = await visit();
    await page.click("#gallery button >> nth=0");
    await page.keyboard.press("ArrowLeft");
    assert.match(await page.getAttribute("#lightbox img", "alt"), /(\d+) of \1$/);
  });

  describe("after a new deploy", () => {
    // Serves index.html as deployed: `cached` to page loads, `latest` to the page's own check.
    async function visitDeployed({ cached, latest }) {
      const page = await visit({ opened: false });
      const loads = [];
      await page.route("**" + BASE + "?*", (route) => {
        const isLoad = route.request().isNavigationRequest();
        const version = isLoad ? cached(loads.length) : latest;
        if (isLoad) loads.push(version);
        const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
        return route.fulfill({ contentType: "text/html", body: html.replace("js/main.js", "js/main.js?v=" + version) });
      });
      await page.goto(page.url() + "?to=Budi");
      await page.waitForTimeout(1000);
      return { page, loads };
    }

    test("an outdated page reloads itself and keeps the guest name", async () => {
      const { page, loads } = await visitDeployed({ cached: (n) => (n ? "new" : "old"), latest: "new" });
      assert.deepEqual(loads, ["old", "new"]);
      assert.equal(await page.textContent("#guest-name"), "Budi");
    });

    test("an up-to-date page does not reload", async () => {
      const { loads } = await visitDeployed({ cached: () => "new", latest: "new" });
      assert.deepEqual(loads, ["new"]);
    });

    test("a page that stays outdated reloads only once", async () => {
      const { loads } = await visitDeployed({ cached: () => "old", latest: "new" });
      assert.deepEqual(loads, ["old", "old"]);
    });
  });

  test("moves the story slider with the dots", async () => {
    const page = await visit();
    await page.click("#dots button >> nth=1");
    await page.locator("#dots button:nth-child(2)[aria-current=true]").waitFor();
  });
});
