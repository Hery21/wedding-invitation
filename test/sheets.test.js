const { test } = require("node:test");
const assert = require("node:assert/strict");
const fakeSheets = require("./fake-sheets");

const RSVP = { type: "rsvp", name: "Ani", phone: "0812 3456", address: "", attending: "Yes", guests: "3" };
const WISH = { type: "wish", name: "Ani", city: "Bogor", message: "Selamat!" };
const lastRow = (tab) => tab.rows.at(-1).slice(1); // without the timestamp

test("saves an RSVP and keeps the leading zero of the phone number", () => {
  const s = fakeSheets();
  assert.equal(s.post(RSVP).ok, true);
  assert.deepEqual(lastRow(s.tabs.RSVP), ["Ani", "0812 3456", "", "Yes", 3]);
});

test("records zero guests when the answer is no", () => {
  const s = fakeSheets();
  s.post({ ...RSVP, attending: "No" });
  assert.equal(lastRow(s.tabs.RSVP).at(-1), 0);
});

test("stores formulas as harmless text", () => {
  const s = fakeSheets();
  assert.equal(s.post({ ...RSVP, name: "=IMPORTXML(1)" }).ok, true);
  assert.equal(lastRow(s.tabs.RSVP)[0], "=IMPORTXML(1)");
});

test("rejects incomplete, unknown and malformed submissions", () => {
  const s = fakeSheets();
  assert.equal(s.post({ ...RSVP, name: " " }).ok, false);
  assert.equal(s.post({ ...RSVP, attending: "Maybe" }).ok, false);
  assert.equal(s.post({ type: "other" }).ok, false);
  assert.equal(JSON.parse(s.rawPost("not json")).ok, false);
  assert.deepEqual(s.tabs, {});
});

test("quietly drops bots that fill in the hidden field", () => {
  const s = fakeSheets();
  assert.equal(s.post({ ...WISH, website: "spam" }).ok, true);
  assert.deepEqual(s.tabs, {});
});

test("lists wishes newest first, without hidden ones", () => {
  const s = fakeSheets();
  ["first", "second", "third"].forEach((message) => s.post({ ...WISH, message }));
  s.tabs.Wishes.rows[2][4] = "x";
  assert.deepEqual(s.get().wishes.map((w) => w.message), ["third", "first"]);
});

test("never exposes RSVPs publicly", () => {
  const s = fakeSheets();
  s.post(RSVP);
  assert.deepEqual(s.get(), { ok: true, wishes: [] });
});
