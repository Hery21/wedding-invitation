// Catches mistakes in js/config.js before they reach the live site.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const window = {};
vm.runInNewContext(read("js/config.js"), { window });
const W = window.WEDDING;

test("every photo, QR code and song exists", () => {
  const files = [
    ...Object.values(W.photos), ...W.gallery, ...W.stories.map((s) => s.photo),
    ...W.gift.accounts.map((a) => a.qr), W.music,
  ].filter((f) => f && !f.startsWith("https://"));
  const missing = files.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  assert.deepEqual(missing, [], "files named in js/config.js that do not exist");
});

test("dates are real and written as YYYY-MM-DD", () => {
  for (const date of [W.date, ...W.events.map((e) => e.date)]) {
    const parsed = new Date(date + "T00:00:00Z");
    assert.ok(!isNaN(parsed) && parsed.toISOString().startsWith(date), `"${date}" is not a valid date`);
  }
});

test("the countdown has a time zone, so every guest sees the same one", () => {
  assert.match(W.countdownTo, /T\d\d:\d\d(:\d\d)?([+-]\d\d:\d\d|Z)$/);
  assert.ok(!isNaN(new Date(W.countdownTo)));
});

test("sheetsUrl is empty or a deployed web app", () => {
  assert.match(W.sheetsUrl, /^$|^https:\/\/script\.google\.com\/.+\/exec$/);
});

test("the link preview in index.html names the couple", () => {
  const html = read("index.html").replaceAll("&amp;", "&");
  const couple = `${W.bride.nickname} & ${W.groom.nickname}`;
  for (const tag of [/<title>(.*?)<\/title>/, /property="og:title" content="(.*?)"/]) {
    assert.ok(html.match(tag)[1].includes(couple), `edit the top of index.html to say "${couple}"`);
  }
});
