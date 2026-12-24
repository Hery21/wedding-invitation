const { test } = require("node:test");
const assert = require("node:assert/strict");
const { guestName, longDate, mapUrl, shortDate, timeLeft } = require("../js/format.js");

test("longDate and shortDate do not depend on the visitor's time zone", () => {
  assert.equal(longDate("2027-03-20").replace(",", ""), "Saturday 20 March 2027");
  assert.equal(shortDate("2027-03-20"), "20 · 03 · 2027");
});

test("timeLeft splits the wait into days, hours, minutes and seconds", () => {
  const ms = (((2 * 24 + 3) * 60 + 4) * 60 + 5) * 1000;
  assert.deepEqual(timeLeft(ms, 0), { d: 2, h: 3, m: 4, s: 5 });
});

test("timeLeft stops at zero after the wedding", () => {
  assert.deepEqual(timeLeft(0, 5000), { d: 0, h: 0, m: 0, s: 0 });
});

test("guestName reads ?to= from the link", () => {
  assert.equal(guestName("?to=Budi%20Santoso"), "Budi Santoso");
  assert.equal(guestName("?to=Budi+%26+Ani"), "Budi & Ani");
  assert.equal(guestName(""), "");
  assert.equal(guestName("?to=" + "a".repeat(200)).length, 80);
});

test("mapUrl prefers the given link and otherwise searches for the venue", () => {
  assert.equal(mapUrl({ map: "https://maps.app.goo.gl/x" }), "https://maps.app.goo.gl/x");
  assert.equal(
    mapUrl({ map: "", venue: "Hall & Co", address: "Jakarta" }),
    "https://www.google.com/maps/search/?api=1&query=Hall%20%26%20Co%2C%20Jakarta"
  );
});
