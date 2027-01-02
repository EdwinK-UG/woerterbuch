#!/usr/bin/env node
"use strict";
/* The addresses inside the film pages (part of `npm run assets`; --check in `npm run check`).

   1. Every import of a film's scripts carries the version of what it loads (?v=<number made from the file and everything
      it imports>). One file then has one address: with two (stage.js and stage.js?v=24) a phone downloads and runs it
      twice. And a new release is never mixed with an older copy.
   2. Each film page names everything its player needs in its head, so the phone asks for all of it at once instead of
      finding one file inside the other. */
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const root = path.resolve(__dirname, ".."), check = process.argv.includes("--check");
const IMPORT = /(\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)(['"])(\.{1,2}\/[^'"?]+\.m?js)(\?[^'"]*)?\2/gm;
const ENGINE = "grammatik/interaktive-fotos/", LOADER = "grammatik/buehne/figuren.js";
const texts = new Map(), out = new Map();
const disk = (file) => fs.readFileSync(path.join(root, file), "utf8");
const read = (file) => { if (!texts.has(file)) texts.set(file, disk(file)); return texts.get(file); };
const from = (file, link) => path.posix.join(path.posix.dirname(file), link);
// comments may mention an import; only real ones count
const code = (text) => text.replace(/^\s*(\/\/|\*|\/\*).*$/gm, (line) => (/\*\/\s*\S/.test(line) ? line : ""));

const links = new Map();
function imports(file) {
  if (!links.has(file)) links.set(file, [...code(read(file)).matchAll(IMPORT)].map((m) => ({ file: from(file, m[3]), later: m[1].includes("(") }))
    .filter((x) => fs.existsSync(path.join(root, x.file))));
  return links.get(file);
}
function reach(file, later, seen = new Set([file])) {
  for (const x of imports(file)) if ((later || !x.later) && !seen.has(x.file)) { seen.add(x.file); reach(x.file, later, seen); }
  return seen;
}
const plain = (file) => read(file).replace(IMPORT, (_, a, q, link) => a + q + link + q);
const number = (text) => String(parseInt(crypto.createHash("sha256").update(text).digest("hex").slice(0, 8), 16));
// the character engine carries the version of its two files, in the loader and in the pages
const engineVersion = number(["rive.js", "rive.wasm"].map((f) => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, ENGINE + f))).digest("hex")).join());
texts.set(LOADER, disk(LOADER).replace(/const ENGINE = '\d+'/, `const ENGINE = '${engineVersion}'`));
const versions = new Map();
const version = (file) => {
  if (!versions.has(file)) versions.set(file, number(/\.m?js$/.test(file) ? [...reach(file, true)].sort().map((f) => f + "\n" + plain(f)).join("\n") : read(file)));
  return versions.get(file);
};

// the film pages: a page whose script leads to the shared character loader, and the 3D film of chapter 413
const pages = fs.readdirSync(path.join(root, "grammatik"), { withFileTypes: true }).filter((d) => d.isDirectory() && !/^(wortlabor|mit-liv)$/.test(d.name))
  .flatMap((d) => fs.readdirSync(path.join(root, "grammatik", d.name)).filter((f) => f.endsWith(".html")).map((f) => `grammatik/${d.name}/${f}`)).sort();
// scripts a page always fetches later with import(): they can come along at once, too
const SOON = { "grammatik/c1/index.html": "grammatik/c1/stage.js", "grammatik/c1/repair.html": "grammatik/c1/repair.js" };
const films = [];
for (const page of pages) {
  const src = /<script type="module" src="(?!https?:)([^"?]+)(\?[^"]*)?"/.exec(read(page)); if (!src) continue;
  const main = from(page, src[1]); if (!fs.existsSync(path.join(root, main))) continue;
  if (reach(main, true).has(LOADER) || page.includes("/uhrwerkstatt/")) films.push({ page, main });
}
const scripts = new Set(films.flatMap((f) => [...reach(f.main, true)]));
for (const file of scripts) out.set(file, read(file).replace(IMPORT, (all, a, q, link) => {
  const target = from(file, link); return scripts.has(target) ? `${a}${q}${link}?v=${version(target)}${q}` : all;
}));
for (const { page, main } of films) {
  const dir = path.posix.dirname(page), rel = (f) => { const r = path.posix.relative(dir, f); return r; };
  const first = [...new Set([...reach(main, false), ...(SOON[page] ? reach(SOON[page], false) : [])])], engine = reach(main, true).has(LOADER);
  const list = [
    ...(engine ? [`<link rel="preload" href="${rel(ENGINE + "rive.js")}?v=${engineVersion}" as="script" crossorigin>`, `<link rel="preload" href="${rel(ENGINE + "rive.wasm")}?v=${engineVersion}" as="fetch" crossorigin>`] : []),
    ...first.map((f) => `<link rel="modulepreload" href="${rel(f)}?v=${version(f)}">`),
  ];
  let html = read(page)
    .replace(/[ \t]*<link rel="(?:modulepreload" href="(?!https?:)[^"]*"|preload" href="[^"]*rive\.(?:js|wasm)(?:\?v=[\d.]+)?" as="(?:script|fetch)" crossorigin)>\n?/g, "")
    .replace(/(<link rel="stylesheet" href=")(?!https?:)([^"?]+\.css)(\?[^"]*)?"/g, (all, a, link) => (fs.existsSync(path.join(root, from(page, link))) ? `${a}${link}?v=${version(from(page, link))}"` : all))
    .replace(/(<script type="module" src=")([^"?]+)(\?[^"]*)?"/, (all, a, link) => `${a}${link}?v=${version(from(page, link))}"`);
  const at = html.search(/[ \t]*(?:<script|<link rel="stylesheet"|<style)/); // before the page's own styles and scripts
  html = html.slice(0, at) + list.join("\n") + "\n" + html.slice(at);
  out.set(page, html);
}
const stale = [...out].filter(([file, text]) => text !== disk(file)).map(([file]) => file);
if (check) { if (stale.length) throw Error("Film addresses are stale (" + stale.slice(0, 4).join(", ") + (stale.length > 4 ? " …" : "") + "). Run npm run assets."); }
else for (const file of stale) fs.writeFileSync(path.join(root, file), out.get(file));
if (!check) console.log(`${films.length} film pages, ${scripts.size} scripts, ${stale.length} files updated`);
