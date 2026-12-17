const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { signV4, clipName, VOICES } = require("../tools/dictionary-audio.cjs");

test("AWS request signing matches AWS's published example", () => {
  const h = signV4({ method: "GET", host: "iam.amazonaws.com", path: "/", query: "Action=ListUsers&Version=2010-05-08",
    headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" }, body: "", region: "us-east-1", service: "iam",
    key: "AKIDEXAMPLE", secret: "wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY", now: new Date("2015-08-30T12:36:00Z") });
  assert.match(h.Authorization, /Signature=5d672d79c15b13162d9279b0855cfba6789a8edb4c82c400e06b5924a6f2b5d7$/);
  assert.equal(h["x-amz-date"], "20150830T123600Z");
});

test("the page looks for clips under the same voices, in the same order, as the recording tool", () => {
  const m = /VOICES=\[([^\]]*)\]/.exec(fs.readFileSync("index.html", "utf8"));
  assert.ok(m, "VOICES in index.html");
  assert.deepEqual(JSON.parse("[" + m[1].replace(/'/g, '"') + "]"), VOICES);
  assert.equal(VOICES[0], "de-DE-SeraphinaMultilingualNeural", "the existing Azure clips keep their names");
  assert.equal(clipName("A", VOICES[0]), "245b78256e77e6adb99fa8127eae581b.mp3", "name of a clip that is live on the media server");
});
