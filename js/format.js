// Pure helpers. Loaded as a plain script in the browser and with require() in the tests.
function longDate(ymd) {
  return new Date(ymd + "T00:00:00Z").toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

function shortDate(ymd) {
  return ymd.split("-").reverse().join(" · ");
}

function timeLeft(target, now) {
  const s = Math.max(0, Math.floor((target - now) / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}

function guestName(search) {
  return (new URLSearchParams(search).get("to") || "").trim().slice(0, 80);
}

function mapUrl({ map, venue, address }) {
  return map || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${venue}, ${address}`);
}

if (typeof module !== "undefined") module.exports = { guestName, longDate, mapUrl, shortDate, timeLeft };
