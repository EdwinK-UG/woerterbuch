// Each chapter has three section readings followed by three listening stories.
// All choices are original course text. The first option in the source is correct.
export function parseChapter(id,source,art,lang='en') {
  const rows=source.trim().split(/\r?\n/).filter(line=>line.trim()).map(line=>line.split('|').map(s=>s.trim()));
  if(rows.length!==6 || rows.some((row,i)=>row.length!==(i<3?8:10) || row.some(s=>!s||/[<>]/.test(s)))) {
    throw Error('Invalid practice file '+id);
  }
  const lines=passage=>passage.split(/(?<=[.!?])\s+/);
  const readingTips=lang==='de'
    ? ['Lies den Text. Wo erkennst du das Muster aus dem Kurs wieder?','Lies den Text laut. Vergleiche deine Aussprache mit der Aufnahme.','Lies den Text und fasse ihn in eigenen Worten zusammen.']
    : ['Read the text. Where do you see the pattern from the lesson?','Read aloud. Compare your pronunciation with the recording.','Read the text and sum it up in your own words.'];
  const listeningTips=lang==='de'
    ? ['Wer spricht oder handelt? Achte auf die Einzelheiten.','Hör genau hin. Was erfährst du erst am Ende?','Versuche, den Inhalt anschließend in eigenen Worten wiederzugeben.']
    : ['Who is speaking or taking action? Listen for details.','Listen closely. What do you learn at the end?','Listen, then retell the story in your own words.'];
  const readings=rows.slice(0,3).map(([section,title,focus,passage,prompt,...answers],i)=>{
    const right=(id+2*i)%3;
    answers.splice(right,0,answers.shift());
    return {section:Number(section),title,focus,art:art[i],lines:lines(passage),check:[prompt,...answers],right,
      tip:(lang==='de'?'Abschnitt ':'Section ')+section+' · '+readingTips[i]};
  });
  const listening=rows.slice(3).map(([title,passage,...qa],i)=>({
    title,lines:lines(passage),art:art[i+3],questions:[qa.slice(0,4),qa.slice(4)],
    tip:listeningTips[i]
  }));
  return {readings,listening};
}

export function recordingScript(id,chapter) {
  const script={};
  chapter.readings.forEach((t,i)=>{script[id+'-r'+(i+1)]=t.lines});
  chapter.listening.forEach((t,i)=>{
    const key=id+'-l'+(i+1);
    script[key]=t.lines;
    t.questions.forEach(([q,a],j)=>{
      script[key+'q'+j]=[q];
      script[key+'a'+j]=[a];
    });
  });
  return script;
}
