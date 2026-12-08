// Entry so that `node --test tests/v2/view3d/` works on Node 22, which treats a
// directory argument as a module path (it resolves to this index.js) instead of
// expanding it. Loads every *.test.mjs in this folder.
"use strict";
const { readdirSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
for (const f of readdirSync(__dirname).filter(n => n.endsWith(".test.mjs")).sort()) import(pathToFileURL(join(__dirname, f)).href);
