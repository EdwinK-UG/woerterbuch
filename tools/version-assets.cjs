const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const hash = (text) =>
  crypto.createHash("sha256").update(text).digest("hex").slice(0, 12);
const files = [
  "config.js",
  "konto.js",
  "js/learner-journey.js",
  "grammatik/c1/concepts.js",
  "grammatik/c1/steps.js",
  "grammatik/c1/rounds.js",
  "grammatik/c1/beats.js",
  "grammatik/c1/explain.js",
  "grammatik/c1/film.js",
  "grammatik/c1/guide.js",
  "grammatik/c1/guide.css",
  "grammatik/mit-liv/guard.js",
  "assets/journey/learner.css",
  "js/icons.js",
  "js/icons-lessons.js",
  "js/course-mail.js",
  "js/course-counts.js",
  "js/film-feedback-inbox.mjs",
  "js/grammar-inbox.mjs",
  "grammatik/feedback.mjs",
  "js/study-sync.js",
  "js/game-messages.js",
  "js/game-i18n.js",
  "js/render-safety.js",
  "js/dictionary-english.js",
  "js/lesson-help.js",
  "js/site-design.js",
  "content/dictionary-english.json",
  "js/pages.js",
  "js/email-verification.js",
  "grammatik/catalog.js",
  "grammatik/grammatik.js",
  "grammatik/illustrations.js",
  "grammatik/pronouns.mjs",
  "grammatik/pronouns.css",
  "grammatik/a1.mjs",
  "grammatik/a1.css",
  "grammatik/activities/a2.mjs",
  "grammatik/activities/b1.mjs",
  "grammatik/activities/b2.mjs",
  "grammatik/activities/c1.mjs",
  "grammatik/activities/ref.mjs",
  "grammatik/activities/explore.mjs",
  "grammatik/activities/explore.css",
  "grammatik/ueben/practice.mjs",
  "grammatik/ueben/art.mjs",
  "grammatik/ueben/figures.mjs",
  "grammatik/verstehen/course.mjs",
  "grammatik/verstehen/workshop.mjs",
  "grammatik/verstehen/foundations.mjs",
  "grammatik/verstehen/ball.mjs",
  "grammatik/verstehen/luna.mjs",
  "grammatik/verstehen/feedback.mjs",
  "grammatik/verstehen/chapters/index.mjs",
  "grammatik/verstehen/chapters/diagrams.mjs",
  "grammatik/verstehen/chapters/garden.css",
  "grammatik/verstehen/chapters/garden.mjs",
  "grammatik/verstehen/chapters/lessons.mjs",
  "grammatik/verstehen/chapters/paths.mjs",
  "grammatik/verstehen/chapters/people.mjs",
  "grammatik/verstehen/chapters/stage.mjs",
  "grammatik/verstehen/roles.mjs",
  "grammatik/verstehen/roles.css",
  "grammatik/ueben/practice.css",
  "grammatik/motion.js",
  "grammatik/watch.js",
  "grammatik/film-stage.js",
  "grammatik/film-props.js",
  "grammatik/film-park.js",
  "grammatik/liv/liv-art.js",
  "grammatik/liv/engine.js",
  "grammatik/liv/film-park.js",
  "grammatik/liv/film-park-3d.js",
  "grammatik/liv/liv.vrm",
  "grammatik/film.js",
  "grammatik/film.css",
  "grammatik/vocabulary.js",
  "grammatik/vocabulary-art.js",
  "grammatik/vocabulary.css",
];
// The story player propagates this version to its catalog, drawing code
// and per-character frame packs. None are needed in the offline shell.
const storyRoot = "grammatik/verstehen/stories";
const storyVersion = hash(
  fs.readdirSync(path.join(root, storyRoot), { recursive: true })
    .filter(name => /\.(mjs|json|css)$/.test(name))
    .map(name => name.split(path.sep).join("/")).sort()
    .map(name => name + hash(read(storyRoot + "/" + name))).join("")
);
let index = read("index.html").replace(
  /(grammatik\/verstehen\/stories\/player\.(?:mjs|css)\?v=)[a-z0-9]+/g,
  (_, prefix) => prefix + storyVersion,
);
for (const file of ["core.bin", "defs.bin"]) {
  index = index.replace(new RegExp(file.replace(".", "\\.") + "\\?v=[a-zA-Z0-9]+", "g"),
    file + "?v=" + hash(fs.readFileSync(path.join(root, file))));
}
// Pre-translated English: one version for all 256 files, from their combined contents.
{
  const dir = path.join(root, "content/english");
  const shards = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^[0-9a-f]{2}\.json$/.test(f)).sort() : [];
  const combined = hash(shards.map((f) => f + hash(fs.readFileSync(path.join(dir, f)))).join(""));
  index = index.replace(/content\/english\/\{xx\}\.json\?v=[a-zA-Z0-9]+/g, "content/english/{xx}.json?v=" + combined);
}
for (const file of files) {
  const escaped = file.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&");
  index = index.replace(
    new RegExp(escaped + "\\?v=[a-zA-Z0-9]+", "g"),
    file + "?v=" + hash(read(file)),
  );
}
// Brand artwork is versioned by hand (?v=7); its bytes still roll the release so a new
// icon or logo always replaces the offline copies.
const landscapes = ["A1", "A2", "B1", "B2", "C1", "liv"].map(name => "assets/journey/" + name + ".webp");
const brandFiles = [
  ...landscapes,
  "favicon.svg", "favicon.ico", "icon-32.png", "icon-64.png", "icon-180.png", "icon-192.png", "icon-512.png",
  "site.webmanifest", "assets/brand/brand.css", "assets/brand/logo-horizontal-mixed.svg",
  "assets/brand/logo-horizontal-mixed-dark.svg", "assets/brand/logo-mark.svg",
];
// The lesson player's files are kept on the device per release (sw.js), so a change in any of them has to make a new one.
const git = (...args) => require("node:child_process").execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1e8 });
const player = git("ls-files", "-co", "--exclude-standard", "grammatik/mit-liv")
  .split("\n").filter((file) => /\.(m?js|css|svg|html)$/.test(file)).sort()
  .map((file) => file + hash(fs.existsSync(path.join(root, file)) ? read(file) : git("show", ":" + file)));   // left out of a partial checkout
const version = hash(
  index + player.join("") +
    files.map((file) => hash(read(file))).join("") +
    brandFiles.map((file) => hash(fs.readFileSync(path.join(root, file)))).join(""),
);
const shell = [
  "./",
  ...files
    .filter((file) => !file.startsWith("grammatik/"))
    .map((file) => file + "?v=" + hash(read(file))),
  "favicon.svg?v=7",
  "icon-180.png?v=7",
  "site.webmanifest?v=7",
  "assets/brand/brand.css?v=7",
  "assets/brand/logo-horizontal-mixed.svg",
  "assets/brand/logo-horizontal-mixed-dark.svg",
  "assets/brand/logo-mark.svg",
];
// The parts of films and lessons (scripts, figures, drawn places) that a phone keeps across releases (sw.js): one
// version per folder, made from git's own fingerprints of its files. Only a folder that changed is fetched again.
const PART = /\.(?:m?js|css|svg|webp|woff2|json|riv|wasm)$/;
const folderOf = (file) => {
  const [a, b, c] = file.split("/");
  return a === "assets" && b === "film" ? [a, b, c].join("/") : a + "/" + b;
};
const blob = (file) => {
  const data = fs.readFileSync(path.join(root, file));
  return crypto.createHash("sha1").update("blob " + data.length + "\0").update(data).digest("hex");
};
const folders = new Map();
const PLACES = ["assets/film", "assets/scene", "assets/seedorf", "assets/grammar", "assets/journey", "grammatik", ":!grammatik/wortlabor"];
const indexed = new Map(git("ls-files", "-s", "--", ...PLACES).split("\n").filter(Boolean)
  .map((line) => { const [info, file] = line.split("\t"); return [file, info.split(" ")[1]]; }));
for (const file of git("ls-files", "-co", "--exclude-standard", "--", ...PLACES).split("\n")) {
  if (!PART.test(file) || file.split("/").length < 3) continue;
  const print = fs.existsSync(path.join(root, file)) ? blob(file) : indexed.get(file);      // left out of a partial checkout
  if (!folders.has(folderOf(file))) folders.set(folderOf(file), []);
  folders.get(folderOf(file)).push(file + " " + print);
}
const parts = Object.fromEntries([...folders].sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([folder, list]) => [folder, hash([...new Set(list)].sort().join("\n")).slice(0, 8)]));
const release =
  "// Generated by tools/version-assets.cjs\nconst SHELL_RELEASE = " +
  JSON.stringify(version) +
  ";\nconst SHELL_ASSETS = " +
  JSON.stringify(shell, null, 2) +
  ";\nconst PART_VERSIONS = " +
  JSON.stringify(parts, null, 1) +
  ";\n";
if (process.argv.includes("--check")) {
  if (index !== read("index.html") || release !== read("release.js"))
    throw Error("Asset versions are stale. Run npm run assets.");
} else {
  fs.writeFileSync(path.join(root, "index.html"), index);
  fs.writeFileSync(path.join(root, "release.js"), release);
}
