// Export the German voice script in playback order. Key names match the MP3s.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {parseChapter,recordingScript} from '../grammatik/leseraum/parse.mjs';

const dir=new URL('../grammatik/leseraum/',import.meta.url);
const read=file=>readFileSync(new URL(file,dir),'utf8');
const scope={window:{}};
runInNewContext(read('course.js'),scope);
const course=scope.window.GRAM_PRACTICE;
const levels=process.argv.slice(2);
for(const level of levels) {
  if(!['A2','B1','B2','C1'].includes(level))throw Error('Expected a level such as B2');
}
const tracks={};
for(const [key,meta] of Object.entries(course)){
  if(levels.length && !levels.includes(meta.level))continue;
  const chapter=parseChapter(Number(key),read('texts/'+key+'.txt'),meta.art);
  Object.assign(tracks,recordingScript(key,chapter));
}
console.log(JSON.stringify(tracks,null,2));
