#!/usr/bin/env node
/* eslint-env node */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "src");
const LOCALES_DIR = path.join(SRC_DIR, "locales");
const LOCALE_FILES = ["en.json", "ru.json", "uz.json"].map((f) => path.join(LOCALES_DIR, f));

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "locales") continue;
      walk(full, acc);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

// Collect keys used across the codebase: t("something"), t('something')
const KEY_RE = /\bt\(\s*(["'])((?:\\.|(?!\1).)*?)\1/g;

function toHumanLabel(key) {
  const leaf = key.split(".").pop() ?? key;
  const spaced = leaf
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function setNested(obj, dottedKey, value) {
  const parts = dottedKey.split(".");
  let node = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (
      node[part] === undefined ||
      node[part] === null ||
      typeof node[part] !== "object" ||
      Array.isArray(node[part])
    ) {
      node[part] = {};
    }
    node = node[part];
  }
  const leaf = parts[parts.length - 1];
  if (typeof node[leaf] !== "string") {
    node[leaf] = value;
  }
}

function hasNested(obj, dottedKey) {
  const parts = dottedKey.split(".");
  let node = obj;
  for (const part of parts) {
    if (node === undefined || node === null || typeof node !== "object" || Array.isArray(node)) {
      return false;
    }
    node = node[part];
  }
  return typeof node === "string";
}

const files = walk(SRC_DIR);
const keys = new Set();

for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(KEY_RE)) {
    keys.add(m[2]);
  }
}

const addedCounts = {};
for (const localePath of LOCALE_FILES) {
  const locale = path.basename(localePath, ".json");
  const json = JSON.parse(fs.readFileSync(localePath, "utf8"));
  let added = 0;
  for (const key of keys) {
    if (!hasNested(json, key)) {
      setNested(json, key, toHumanLabel(key));
      added++;
    }
  }
  fs.writeFileSync(localePath, JSON.stringify(json, null, 2) + "\n", "utf8");
  addedCounts[locale] = added;
}

console.log(`Scanned ${files.length} files, ${keys.size} unique keys.`);
console.log(`Keys added per locale:`, addedCounts);
