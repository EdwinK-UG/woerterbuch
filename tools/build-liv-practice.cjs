// Produces a self-contained public demo. Never read the course, saved answers, or recordings.
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html=read('tools/liv-practice.html')
  .replace('/* ACTIVITY_CSS */',()=>read('grammatik/mit-liv/liv-visual.css'))
  .replace('/* ACTIVITY_JS */',()=>read('grammatik/mit-liv/liv-visual.mjs'))
  .replace('/* TOPICS */',()=>read('grammatik/liv-topics.json').replaceAll('<','\\u003c'));
if(require.main===module)process.stdout.write(html);
module.exports=html;
