// Runs the real Code.gs against an in-memory Google Sheet.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const CODE = fs.readFileSync(path.join(__dirname, "../google-apps-script/Code.gs"), "utf8");

// Like Sheets: a leading apostrophe means "store as plain text" and is not part of the value.
const store = (v) => {
  if (typeof v !== "string") return v;
  if (v.startsWith("'")) return v.slice(1);
  if (/^[=+@-]/.test(v)) throw new Error("Sheets would run this as a formula: " + v);
  return v;
};

module.exports = function fakeSheets() {
  const tabs = {};
  const newTab = () => {
    const rows = [];
    return {
      rows,
      appendRow: (row) => rows.push(Array.from(row, store)),
      setFrozenRows() {},
      getDataRange: () => ({ getValues: () => rows }),
    };
  };
  const context = vm.createContext({
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (name) => tabs[name] || null,
        insertSheet: (name) => (tabs[name] = newTab()),
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: (text) => ({ setMimeType: () => text }) },
  });
  vm.runInContext(CODE, context);
  return {
    tabs,
    rawPost: (contents) => context.doPost({ postData: { contents } }),
    rawGet: () => context.doGet(),
    post: (data) => JSON.parse(context.doPost({ postData: { contents: JSON.stringify(data) } })),
    get: () => JSON.parse(context.doGet()),
  };
};
