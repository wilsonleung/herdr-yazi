#!/usr/bin/env node
// Open the file explorer plugin pane. Works on linux, macOS, and Windows.
// Usage: node open-pane.js [--placement split|tab] [--direction down]
"use strict";

const { spawnSync } = require("node:child_process");
const path = require("node:path");
const os = require("node:os");

const ROOT =
  process.env.HERDR_PLUGIN_ROOT || path.resolve(__dirname, "..");
const HERDR = process.env.HERDR_BIN_PATH || "herdr";

// ---- arg parsing ----
const argv = process.argv.slice(2);
let placement = "split";
let direction = null;
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--placement") placement = argv[++i];
  else if (argv[i] === "--direction") direction = argv[++i];
}

// ---- resolve target directory ----
function resolveDir() {
  const env = process.env;
  if (env.HERDR_EXPLORER_DIR) return env.HERDR_EXPLORER_DIR;
  if (env.HERDR_PLUGIN_CONTEXT_JSON) {
    try {
      const ctx = JSON.parse(env.HERDR_PLUGIN_CONTEXT_JSON);
      const dir = ctx.focused_pane_cwd || ctx.workspace_cwd;
      if (typeof dir === "string" && dir) return dir;
    } catch {}
  }
  return process.cwd();
}

function runHerdr(args) {
  const r = spawnSync(HERDR, args, {
    encoding: "utf8",
    shell: os.platform() === "win32", // resolve .cmd/.exe shims on Windows
  });
  if (r.error) {
    console.error(`failed to run ${HERDR}: ${r.error.message}`);
    process.exit(1);
  }
  return r.stdout || "";
}

// ---- open pane ----
const dir = resolveDir();
const openArgs = [
  "plugin", "pane", "open",
  "--plugin", "ray.file-explorer",
  "--entrypoint", "explorer",
  "--placement", placement,
  "--cwd", dir,
];
if (direction) openArgs.push("--direction", direction);

const out = runHerdr(openArgs);
const m = out.match(/"tab_id":\s*"([^"]*)"/);
const tab = m && m[1];

if (placement === "tab") {
  if (!tab) {
    console.error(`failed to open explorer tab: ${out}`);
    process.exit(1);
  }
  process.exitCode = spawnSync(HERDR, ["tab", "focus", tab], {
    encoding: "utf8",
    shell: os.platform() === "win32",
  }).status ?? 1;
}