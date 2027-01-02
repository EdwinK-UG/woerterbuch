// Keys are stable course IDs, not the displayed chapter numbers. These are
// additional ungraded demonstrations. The chapter still owns its teaching text.
export const lessons = new Map();
const split = s => s.split('|');
const group = (names, pictures='') => split(names).map((label,i)=>({label, pic:pictures.split(' ')[i]}));
const demo = (line, rule, art) => ({line, rule, art});
const cap = s => s[0].toUpperCase()+s.slice(1);
const cast = group('ich|du|er|wir|ihr|sie', 'lena mia opa lena+jonas kids ito');
const persons = cast.map(x=>x.label);
const subject = i=>cap(persons[i]);
const pairs = (left,right) => ({left,right});
const named = group('Lena|Kato|Mia','lena kato mia');
const verbs = names=>group(names);
const marked = w=>'{e:'+w+'}';
const form = (inf,person) => split(forms[inf])[person];
const forms = {
  lernen:'lerne|lernst|lernt|lernen|lernt|lernen',
  arbeiten:'arbeite|arbeitest|arbeitet|arbeiten|arbeitet|arbeiten',
  tanzen:'tanze|tanzt|tanzt|tanzen|tanzt|tanzen',
  sammeln:'sammle|sammelst|sammelt|sammeln|sammelt|sammeln',
  sein:'bin|bist|ist|sind|seid|sind', haben:'habe|hast|hat|haben|habt|haben',
  mögen:'mag|magst|mag|mögen|mögt|mögen', wissen:'weiß|weißt|weiß|wissen|wisst|wissen',
  tun:'tue|tust|tut|tun|tut|tun',
  lesen:'lese|liest|liest|lesen|lest|lesen', schlafen:'schlafe|schläfst|schläft|schlafen|schlaft|schlafen',
  fahren:'fahre|fährst|fährt|fahren|fahrt|fahren', helfen:'helfe|hilfst|hilft|helfen|helft|helfen',
  nehmen:'nehme|nimmst|nimmt|nehmen|nehmt|nehmen',
  können:'kann|kannst|kann|können|könnt|können', wollen:'will|willst|will|wollen|wollt|wollen',
  möchten:'möchte|möchtest|möchte|möchten|möchtet|möchten', müssen:'muss|musst|muss|müssen|müsst|müssen',
  dürfen:'darf|darfst|darf|dürfen|dürft|dürfen', sollen:'soll|sollst|soll|sollen|sollt|sollen',
  war:'war|warst|war|waren|wart|waren', hatte:'hatte|hattest|hatte|hatten|hattet|hatten'
};
// The topic, controls and result change together. Each follow-up focuses on
// a different instance of the same rule. The first answer is the key, shuffled in the UI.
function lesson(id, prompt, controls, render, checks, initial=[]) {
  lessons.set(id,{prompt:split(prompt),controls,render,checks,initial:controls.map((_,i)=>initial[i]??0)});
}

lesson(2,'Wer macht was? Wechsle Person und Verb.|Who does what? Change the person and verb.|Qui fait quoi ? Change de personne et de verbe.|Nani anafanya nini? Badili nafsi na kitenzi.',
  [cast,verbs('lernen|arbeiten|tanzen|sammeln')], (p,v)=>{
    const inf=['lernen','arbeiten','tanzen','sammeln'][v], word=form(inf,p);
    const stem=v===3 && p===0?'samml':['lern','arbeit','tanz','sammel'][v];
    const end=word.slice(stem.length);
    return demo(subject(p)+' '+stem+marked(end)+' '+['Deutsch','heute','gern','Bücher'][v]+'.',
      inf+' → '+stem+' + '+end,['@library','@office','@party','book'][v]);
  }, [
    ['mia','Du lern__ schnell.','st|t|en','du → -st'],
    ['kids','Ihr arbeit__ heute.','et|t|en','arbeit + et'],
    ['lena','Lena __ gern.','tanzt|tanzst|tanze','tanzen → sie tanzt']
  ],[1,0]);

lesson(3,'Was passt zu wem? Probiere fünf Verben aus.|Try five verbs with different people.|Essaie cinq verbes avec différentes personnes.|Jaribu vitenzi vitano na nafsi tofauti.',
  [cast,verbs('sein|haben|mögen|wissen|tun')], (p,v)=>{
    const inf=['sein','haben','mögen','wissen','tun'][v], word=form(inf,p);
    return demo(subject(p)+' '+marked(word)+' '+['müde','einen Ball','Eis','die Antwort','etwas Gutes'][v]+'.',
      inf+' → '+persons[p]+' '+word,['@sleep','ball','berry-ice','@book','@flowers'][v]);
  }, [
    ['lena','Ich __ zu Hause.','bin|ist|sind','sein → ich'],
    ['kids','Ihr __ Zeit.','habt|hat|hast','haben → ihr'],
    ['opa','Er __ die Antwort.','weiß|weißt|wissen','wissen → er'],
    ['mia','Du __ Erdbeeren.','magst|mögt|mag','mögen → du']
  ]);

lesson(4,'Wann ändert sich der Vokal? Wechsle die Person.|Change the person. When does the vowel change?|Change de personne. Quand la voyelle change-t-elle ?|Badili nafsi. Irabu inabadilika lini?',
  [cast,verbs('lesen|fahren|schlafen|helfen|nehmen')], (p,v)=>{
    const inf=['lesen','fahren','schlafen','helfen','nehmen'][v], word=form(inf,p);
    const before=['e','a','a','e','e'][v], now=p===1||p===2 ? ['ie','ä','ä','i','i'][v] : before;
    return demo(subject(p)+' '+marked(word)+' '+['ein Buch','mit dem Zug','gut','Mia','den Bus'][v]+'.',
      before+' → '+now+'   ·   '+inf+' → '+word,['book','@train','@sleep','mia','@bus'][v]);
  },[
    ['mia','Du __ ein Buch.','liest|lese|lest','lesen · e → ie'],
    ['kids','Ihr __ mit dem Bus.','fahrt|fährt|fahren','ihr · a → a'],
    ['opa','Er __ den Zug.','nimmt|nehmt|nehme','nehmen · e → i']
  ],[1,0]);

// Questions and word order
lesson(10,'Frag nach! Wähle eine Person und ein Fragewort.|Interview someone. Choose a person and a question word.|Choisis une personne et un mot interrogatif.|Chagua mtu na neno la kuuliza.',
  [named,group('Wer|Woher|Wo|Wohin|Was|Wann')],(p,w)=>{
    const name=named[p].label;
    const questions=['bist du','kommst du','wohnst du','gehst du','machst du gern','lernst du Deutsch'];
    const answers=[
      'Ich bin '+name,'Ich komme aus '+['Bonn','Kampala','Ulm'][p],
      'Ich wohne in '+['Köln','Berlin','Hamburg'][p], 'Ich gehe '+['ins Kino','zum Markt','in den Park'][p],
      ['Ich lese gern','Ich koche gern','Ich male gern'][p], 'Ich lerne '+['am Abend','am Morgen','am Nachmittag'][p]+' Deutsch'
    ];
    return demo(marked(['Wer','Woher','Wo','Wohin','Was','Wann'][w])+' '+questions[w]+'?\n'+answers[w]+'.',
      ['Wer → Person','Woher → Herkunft','Wo → Ort','Wohin → Ziel','Was → Aktivität','Wann → Zeit'][w],named[p].pic);
  },[
    ['@village','__ kommst du? – Aus Bern.','Woher|Wohin|Wo','aus → Woher?'],
    ['@cinema','__ gehst du? – Ins Kino.','Wohin|Wo|Wer','ins Kino → Ziel'],
    ['@calendar','__ kommst du? – Am Montag.','Wann|Wo|Was','am Montag → Zeit']
  ],[0,1]);

lesson(11,'Frag Mia und ändere ihre Antwort.|Ask Mia. Change her answer and the question.|Interroge Mia et change sa réponse.|Muulize Mia na ubadili jibu lake.',
  [group('Kommst du mit?|Kommst du nicht mit?'),group('Mia kommt|Mia bleibt hier','mia @room')],(neg,stay)=>{
    const answer=stay?'Nein':neg?'Doch':'Ja';
    return demo('{v:Kommst} du '+(neg?'nicht ':'')+'mit?\n'+marked(answer)+', '+(stay?'ich bleibe hier.':'ich komme mit.'),
      (neg?'nicht → ':'')+answer.toLowerCase(),'mia');
  },[
    ['@cinema','Kommst du nicht mit? – __, ich komme mit!','Doch|Nein|Ja','nicht? → doch!'],
    ['@room','Gehst du raus? – __, ich bleibe hier.','Nein|Ja|Doch','raus ≠ hier'],
    ['@swim','Schwimmst du gern? – __, sehr gern.','Ja|Doch|Nein','gern → ja']
  ],[1,0]);

lesson(12,'Was kommt zuerst? Setze einen Satzteil nach vorn.|Put a different phrase first. Watch the verb.|Place un autre groupe en tête. Observe le verbe.|Weka sehemu nyingine mwanzoni. Angalia kitenzi.',
  [group('ins Kino|zum Markt|zur Schule','@cinema @market @book'),group('Wer?|Wann?|Wohin?')],(scene,first)=>{
    const [who,verb,when,where]=[
      ['wir','gehen','heute','ins Kino'],['Lena','geht','am Samstag','zum Markt'],['Mia','fährt','am Morgen','zur Schule']
    ][scene];
    const start=[who,when,where][first], end=[who,when,where].filter((_,i)=>i!==first);
    return demo('{n:'+cap(start)+'} {v:'+verb+'} '+end.join(' ')+'.','1 · '+cap(start)+'   →   2 · '+verb, ['@cinema','@market','@book'][scene]);
  },[
    ['@cinema','Heute __ wir ins Kino.','gehen|wir|heute','1 · Heute → 2 · Verb'],
    ['@train','Am Freitag __ Lena nach Bonn.','fährt|Lena|fahren','Am Freitag = Position 1'],
    ['@book','Zur Schule __ die Kinder zu Fuß.','gehen|geht|die Kinder','die Kinder → gehen']
  ],[0,1]);

// Nouns, articles and negation
const things = group('Apfel|Buch|Blume|Handy|Fenster|Ball','apple book flower phone window ball');
lesson(14,'Wähle ein Bild und zähle die Dinge.|Pick a picture and change the number.|Choisis une image et change la quantité.|Chagua picha na ubadili idadi.',
  [things,group('1|2|3|4|5')],(i,k)=>{
    const one=['der Apfel','das Buch','die Blume','das Handy','das Fenster','der Ball'][i];
    const plural=['Äpfel','Bücher','Blumen','Handys','Fenster','Bälle'][i];
    const count=['ein','zwei','drei','vier','fünf'][k];
    return demo(k?'Das sind '+count+' '+marked(plural)+'.':'Das ist '+(i===2?'eine ':'ein ')+marked(things[i].label)+'.',
      one+' → die '+plural, {repeat:things[i].pic,count:k+1});
  },[
    ['book','ein Buch → zwei __','Bücher|Buche|Büchern','u → ü · + er'],
    ['flower','eine Blume → drei __','Blumen|Blumes|Blume','-e + n'],
    ['phone','ein Handy → vier __','Handys|Handyen|Handy','+ s'],
    ['window','ein Fenster → fünf __','Fenster|Fensters|Fenstern','Fenster → Fenster'],
    ['ball','ein Ball → drei __','Bälle|Ballen|Balls','a → ä · + e']
  ],[0,1]);

const clues=group('Schmetterling|Zeitung|Mädchen|Sommer|Erdbeere|Brötchen','butterfly paper mia @meadow berry @breakfast');
lesson(49,'Finde den Artikel. Welcher Hinweis hilft dir?|Find the article. Which clue helps?|Trouve l’article. Quel indice te guide ?|Tafuta kibainishi. Ni kidokezo gani kinakusaidia?',
  [clues,group('der|die|das')],(i,guess)=>{
    const noun=clues[i].label, article=['der','die','das','der','die','das'][i];
    const why=['-ling','-ung','-chen','Jahreszeit','-e (oft die)','-chen'][i];
    const correct=article===['der','die','das'][guess];
    return {...demo(correct?marked(article)+' '+noun:noun,why+' → '+(correct?article:'?'),clues[i].pic),
      verdict:guess<0?'':correct?'right':'again'};
  },[
    ['paper','__ Zeitung','die|der|das','-ung → die'],
    ['butterfly','__ Schmetterling','der|die|das','-ling → der'],
    ['mia','__ Mädchen','das|der|die','-chen → das'],
    ['@snow','__ Winter','der|die|das','Jahreszeit → der']
  ],[0,-1]);

lesson(15,'Was ist neu, was ist bekannt? Erzähle weiter.|Introduce something, then mention it again.|Présente quelque chose, puis reparle-en.|Taja kitu kipya kisha ukitaje tena.',
  [group('Hund|Tasche|Buch|Äpfel','dog bag book apple'),group('neu|bekannt')],(i,known)=>{
    const name=['Hund','Tasche','Buch','Äpfel'][i], art=['ein','eine','ein',''][i],def=['der','die','das','die'][i];
    const first='Da '+(i===3?'sind':'ist')+' '+(art?marked(art)+' ':'')+name+'.';
    return demo(first+(known?'\n'+marked(cap(def))+' '+name+' '+['spielt.','ist grün.','ist blau.','sind rot.'][i]:''),
      (art||'∅')+' → '+(known?def:'?'),['dog','bag','book',{repeat:'apple',count:3}][i]);
  },[
    ['dog','Da ist __ Hund. Ich kenne ihn noch nicht.','ein|eine|einen','neu · der → ein'],
    ['bag','Da ist eine Tasche. __ Tasche ist grün.','Die|Der|Das','bekannt · die Tasche'],
    ['apple','Wir kaufen __ Äpfel. (Plural, neu)','∅|ein|einen','Plural → ∅']
  ],[0,1]);

lesson(16,'Mach aus Ja ein Nein. Was ändert sich?|Make the sentence negative. What changes?|Mets la phrase à la forme négative.|Badili sentensi iwe ya kukanusha.',
  [group('ein Apfel|der Apfel|müde|Tee','apple apple @sleep tea'),group('Ja|Nein')],(i,no)=>{
    const yes=['Ich habe einen Apfel.','Ich esse den Apfel.','Ich bin müde.','Ich trinke Tee.'];
    const neg=['Ich habe {e:keinen} Apfel.','Ich esse den Apfel {e:nicht}.','Ich bin {e:nicht} müde.','Ich trinke {e:keinen} Tee.'];
    return demo(no?neg[i]:yes[i],['einen → keinen','den → nicht','müde → nicht müde','Tee → keinen Tee'][i],
      {pic:['apple','apple','@sleep','tea'][i],no:!!no});
  },[
    ['book','Ich habe __ Buch.','kein|nicht|keine','ein Buch → kein Buch'],
    ['@sleep','Ich bin __ müde.','nicht|kein|keine','Adjektiv → nicht'],
    ['ball','Wir haben __ Ball.','keinen|kein|nicht','einen → keinen']
  ],[0,1]);

const fruit=group('Apfel|Erdbeere|Zitrone','apple berry lemon');
lesson(47,'Erfinde eine Sorte. Welches Wort bestimmt den Artikel?|Make a new flavour. Which word gives it its article?|Compose un parfum. Quel mot donne son article ?|Tengeneza ladha. Ni neno gani linaamua kibainishi?',
  [fruit,group('der Saft|das Eis|die Marmelade')],(f,h)=>{
    const stem=['Apfel','Erdbeer','Zitronen'][f],noun=['Saft','Eis','Marmelade'][h],art=['der','das','die'][h];
    return demo(marked(art)+' '+stem+marked(noun.toLowerCase()),stem+' + '+noun+' → '+art,fruit[f].pic+'-'+['juice','ice','jam'][h]);
  },[
    ['apple-juice','Apfel + der Saft → __ Apfelsaft','der|die|das','Saft → der'],
    ['berry-ice','Erdbeere + das Eis → __ Erdbeereis','das|der|die','Eis → das'],
    ['lemon-jam','Zitrone + die Marmelade → __ Zitronenmarmelade','die|das|der','Marmelade → die']
  ]);

// Cases: the identity, direction or point of view changes the grammar.
const animals=group('Hund & Katze|Katze & Vogel|Vogel & Hund','dog tabby bird');
lesson(17,'Wer sieht wen? Tausche die Rollen.|Who sees whom? Swap the roles.|Qui voit qui ? Inverse les rôles.|Nani anamwona nani? Badilisha nafasi.',
  [animals,group('Hund → Katze|Katze → Hund'),group('sehen|hören')],(pair,reverse,v)=>{
    const a=(pair+reverse)%3,b=(pair+1-reverse)%3;
    const nouns=['Hund','Katze','Vogel'],pics=['dog','tabby','bird'];
    const agent=(a===1?'Die ':'Der ')+nouns[a],patient=(b===1?'die ':'den ')+nouns[b];
    return demo('{n:'+agent+'} '+(v?'hört':'sieht')+' {a:'+patient+'}.',
      'Wer? '+agent+'   →   Wen? '+patient, pairs(pics[a],pics[b]));
  },[
    ['tabby','Die Katze sieht __ Hund.','den|der|dem','wen? · der → den'],
    ['bird','Der Vogel hört __ Katze.','die|der|das','wen? · die → die'],
    ['dog','__ Hund sieht den Vogel.','Der|Den|Dem','wer? → Nominativ']
  ],[0,1,0]);

const gifts=group('Ball|Blume|Buch','ball flower book');
const receiver=group('der Mann|die Frau|das Kind|die Kinder','opa lena mia kids');
lesson(18,'Verschenke etwas. Wer bekommt es?|Give a present. Who receives it?|Offre un cadeau. Qui le reçoit ?|Toa zawadi. Nani anaipokea?',
  [receiver,gifts],(r,g)=>{
    const person=['dem Mann','der Frau','dem Kind','den Kindern'][r];
    return demo('Ich gebe {d:'+person+'} {a:'+['einen Ball','eine Blume','ein Buch'][g]+'}.',
      'Wem?   '+receiver[r].label+' → '+person,pairs(gifts[g].pic,receiver[r].pic));
  },[
    ['mia','Ich helfe __ Kind.','dem|das|den','wem? · das → dem'],
    ['kids','Ich gebe den __ ein Buch.','Kindern|Kinder|Kind','Plural · Kinder + n'],
    ['lena','Ich schenke __ Frau eine Blume.','der|die|den','wem? · die → der']
  ],[3,0]);

const possessions=group('Ball|Tasche|Buch|Schuhe','ball bag book shoes');
lesson(19,'Wem gehört das? Wechsle den Besitzer.|Whose is it? Pass the object to someone else.|À qui est-ce ? Change de propriétaire.|Ni ya nani? Badili mwenye kitu.',
  [group('ich|du|Kato|Lena|wir|ihr','mia jonas kato lena kids ito'),possessions],(p,n)=>{
    const stem=['mein','dein','sein','ihr','unser','euer'][p],end=n===1||n===3?'e':'';
    const word=(end && p===5?'eur':stem)+end;
    return demo('Das '+(n===3?'sind':'ist')+' '+marked(word)+' '+possessions[n].label+'.',
      stem+' + '+['der','die','das','die'][n]+' → '+word,pairs(['mia','jonas','kato','lena','kids','ito'][p],possessions[n].pic));
  },[
    ['lena','Lena hat ein Buch. Das ist __ Buch.','ihr|sein|ihre','Lena → ihr · das Buch'],
    ['kato','Kato hat eine Tasche. Das ist __ Tasche.','seine|sein|ihre','Kato → sein · die Tasche'],
    ['shoes','Ihr habt Schuhe. Das sind __ Schuhe.','eure|euer|unser','ihr → euer · Plural → eure']
  ],[2,1]);

lesson(20,'Zeig auf ein Bild und ändere die Frage.|Point to an object and change the question.|Montre un objet et change la question.|Onyesha kitu kisha ubadili swali.',
  [possessions,group('Wer oder was?|Wen oder was?|Mit wem oder was?')],(n,c)=>{
    const ending=[['er','e','es','e'],['en','e','es','e'],['em','er','em','en']][c][n];
    const noun=c===2 && n===3?'Schuhen':possessions[n].label;
    const line=['Welch'+marked(ending)+' '+noun+(n===3?' sind neu?':' ist neu?'),
      'Welch'+marked(ending)+' '+noun+' nimmst du?', 'Mit welch'+marked(ending)+' '+noun+[' spielst du?',' reist du?',' lernst du?',' läufst du?'][n]][c];
    return demo(line+'\n'+(c===2?'Mit dies':'Dies')+marked(ending)+' hier!',
      ['Nominativ','Akkusativ','Dativ'][c]+' · -'+ending,possessions[n].pic);
  },[
    ['ball','Welchen Ball? – __ hier!','Diesen|Dieser|Diesem','-en → -en'],
    ['bag','Mit welcher Tasche? – Mit __!','dieser|diese|diesen','mit → Dativ · -er'],
    ['book','__ Buch ist neu? – Dieses hier.','Welches|Welcher|Welche','dieses → -es']
  ],[0,1]);

const targets=group('ich|du|er|sie|wir|ihr|sie (Pl.)|Sie','lena mia opa ana lena+mia kids ito berger');
lesson(21,'Wen sieht Kato? Wem hilft er? Wechsle das Verb.|Who does Kato see or help? Switch verbs.|Qui Kato voit-il ou aide-t-il ? Change de verbe.|Kato anamwona au anamsaidia nani? Badili kitenzi.',
  [targets,group('sehen|helfen|mit|ohne')],(p,v)=>{
    const dat=v===1||v===2;
    const pronoun=(dat?['mir','dir','ihm','ihr','uns','euch','ihnen','Ihnen']:['mich','dich','ihn','sie','uns','euch','sie','Sie'])[p];
    return demo('Kato '+['sieht','hilft','lernt mit','lernt ohne'][v]+(dat?' {d:':' {a:')+pronoun+'}.',
      (dat?'Dativ':'Akkusativ')+' · '+targets[p].label+' → '+pronoun,pairs('kato',targets[p].pic));
  },[
    ['mia','Ich sehe __. (du)','dich|dir|du','sehen → Akkusativ'],
    ['opa','Lena hilft __. (er)','ihm|ihn|er','helfen → Dativ'],
    ['kids','Kato kommt mit __. (ihr)','euch|ihr|uns','mit → Dativ'],
    ['lena','Sie fährt ohne __. (ich)','mich|mir|ich','ohne → Akkusativ']
  ],[1,1]);

// Modal verbs, prefixes and requests
const modal=['können','wollen','möchten','müssen','dürfen','sollen'];
lesson(5,'Baue einen Satz. Was steht am Ende?|Build the sentence. What goes last?|Construis la phrase. Quel verbe va à la fin ?|Unda sentensi. Nini kinakuja mwishoni?',
  [cast,verbs(modal.join('|')),group('schwimmen|einkaufen|lesen')],(p,m,a)=>{
    const v=form(modal[m],p),inf=['schwimmen','einkaufen','lesen'][a];
    return demo(subject(p)+' {v:'+v+'} heute {t:'+inf+'}.','2 · '+v+'    …    '+inf,['@swim','@market','book'][a]);
  },[
    ['@swim','Du __ heute schwimmen. (können)','kannst|könnt|kann','du → kannst'],
    ['@market','Wir müssen heute __.','einkaufen|kaufen ein|eingekauft','Modalverb + Infinitiv'],
    ['@library','Ihr __ hier lesen. (dürfen)','dürft|dürfen|darf','ihr → dürft']
  ],[3,0,1]);

lesson(6,'Kannst du es oder möchtest du es? Wechsle die Absicht.|A skill, a plan or a wish? Change the meaning.|Capacité, intention ou souhait ? Change le sens.|Uwezo, mpango au ombi? Badili maana.',
  [group('schwimmen|kochen|reisen','@swim @cooking @train'),group('Fähigkeit|fester Plan|Wunsch'),group('ich|du|wir')],(a,m,k)=>{
    const p=[0,1,3][k],v=form(modal[m],p);
    return demo(subject(p)+' '+marked(v)+' '+['schwimmen','kochen','reisen'][a]+'.',
      modal[m]+' · '+['Das geht!','Das ist der Plan.','Das wäre schön!'][m],['@swim','@cooking','@train'][a]);
  },[
    ['@swim','Ich __ schwimmen. (Fähigkeit)','kann|will|möchte','Fähigkeit → können'],
    ['tea','Ich __ bitte einen Tee. (höflich)','möchte|will|muss','höflich → möchten'],
    ['@train','Wir __ reisen. (wollen)','wollen|will|wollt','wir → wollen']
  ]);

lesson(7,'Regel, Erlaubnis oder Auftrag? Schalte „nicht“ dazu.|A rule, permission or instructions? Add “nicht”.|Règle, permission ou consigne ? Ajoute « nicht ».|Sheria, ruhusa au agizo? Ongeza “nicht”.',
  [group('hier warten|heute arbeiten|jetzt gehen','@wait @office @walk'),group('müssen|dürfen|sollen'),group('Ja|+ nicht')],(a,m,no)=>{
    const words=['musst','darfst','sollst'],verbs=['warten','arbeiten','gehen'];
    return demo('Du '+marked(words[m])+' '+['hier','heute','jetzt'][a]+(no?' {e:nicht} ':' ')+verbs[a]+'.',
      [['Pflicht','freiwillig'],['erlaubt','verboten'],['Auftrag','Bitte, das nicht zu tun']][m][no],['@wait','@office','@walk'][a]);
  },[
    ['@office','Samstag ist frei. Du __ nicht arbeiten. (freiwillig)','musst|darfst|sollst','keine Pflicht → nicht müssen'],
    ['@swim','Schwimmen verboten! Du __ hier nicht schwimmen.','darfst|musst|willst','Verbot → nicht dürfen'],
    ['@doctor','Der Arzt sagt: „Bleib zu Hause!“ Ich __ zu Hause bleiben.','soll|darf|will','Auftrag → sollen']
  ],[1,0,1]);

lesson(8,'Teile das Verb und setze es wieder zusammen.|Split the verb and put it back together.|Sépare le verbe puis réunis ses deux parties.|Tenganisha kitenzi kisha ukiunganishe tena.',
  [group('anrufen|einkaufen|aufstehen|zumachen','phone @market @sleep window'),group('Aussage|Frage|mit Modalverb')],(v,m)=>{
    const [prefix,stem,body]=[['an','rufe','Opa'],['ein','kaufe','heute'],['auf','stehe','um sieben Uhr'],['zu','mache','das Fenster']][v];
    const inf=prefix+stem+'n';
    const lines=['Ich {v:'+stem+'} '+body+' {t:'+prefix+'}.','{v:'+cap(stem)+'} ich '+body+' {t:'+prefix+'}?',
      'Ich {v:will} '+body+' {t:'+inf+'}.'];
    return demo(lines[m],m===2?'will … '+inf:inf+' → '+stem+' … '+prefix,['phone','@market','@sleep','window'][v]);
  },[
    ['phone','Ich rufe dich __. (anrufen)','an|auf|ein','an + rufen'],
    ['@sleep','Wann __ du auf?','stehst|aufstehst|steht','aufstehen → du stehst … auf'],
    ['@market','Mia will heute __.','einkaufen|kauft ein|kaufen ein','will + Infinitiv']
  ]);

lesson(48,'Was ist anders? Schalte um.|Flip the switch. What has changed?|Bascule l’interrupteur. Que remarques-tu ?|Bonyeza swichi. Nini kimebadilika?',
  [group('Licht|Fenster|Lena|Laden','@lamp window lena @shop'),group('an|aus')],(i,off)=>{
    const [start,on,end]=[['Das Licht ist','an','aus'],['Das Fenster ist','auf','zu'],['Lena ist','da','weg'],['Der Laden hat','auf','zu']][i];
    return demo(start+' '+marked(off?end:on)+'.',on+' ↔ '+end,{switch:i,off});
  },[
    ['@lamp','Es ist dunkel. Das Licht ist __.','aus|zu|weg','an ↔ aus'],
    ['@shop','Heute ist der Laden geschlossen. Er hat __.','zu|aus|weg','auf ↔ zu'],
    ['lena','Lena ist hier. Sie ist __.','da|zu|an','hier → da']
  ]);

lesson(9,'An wen geht die Bitte? Sprich eine oder mehrere Personen an.|Give a different person or group a request.|Adresse ta demande à une personne ou à un groupe.|Mwelekeze mtu mmoja au watu kadhaa ombi lako.',
  [group('du|ihr|Sie','mia kids berger'),group('kommen|lesen|fahren|sein'),group('direkt|mit bitte')],(p,v,polite)=>{
    const verb=[['Komm','Kommt','Kommen Sie'],['Lies','Lest','Lesen Sie'],['Fahr','Fahrt','Fahren Sie'],['Sei','Seid','Seien Sie']][v][p];
    return demo(marked(verb)+(polite?' bitte ':' ')+['mit','den Text','langsam','leise'][v]+'!',
      ['du','ihr','Sie'][p]+' → '+verb,['mia','kids','berger'][p]);
  },[
    ['mia','Mia, __ bitte mit!','komm|kommt|kommen','du → komm'],
    ['kids','Kinder, __ bitte den Text!','lest|lies|lesen','ihr → lest'],
    ['berger','Herr Berger, __ Sie bitte leise!','seien|seid|sei','Sie → seien Sie']
  ],[0,1,1]);

// Time, places and prepositions
lesson(32,'Plane ein Treffen. Was passt vor die Zeitangabe?|Plan a meeting. Which preposition goes with the time?|Fixe un rendez-vous. Quelle préposition choisir ?|Panga mkutano. Kihusishi gani kinafaa kwa wakati huu?',
  [group('Monat|Tag|Uhrzeit|Tag + Uhrzeit'),group('Mai|Juni|Juli'),group('Montag|Mittwoch|Freitag'),group('8.00|12.00|16.00')],(precision,m,d,h)=>{
    const month=['Mai','Juni','Juli'][m],day=['Montag','Mittwoch','Freitag'][d],hour=[8,12,16][h];
    const clock='{e:um} '+hour+' Uhr',date='{e:am} '+day;
    return demo('Wir treffen uns '+['{e:im} '+month,date,clock,date+' '+clock][precision]+'.',
      ['im + Monat','am + Tag','um + Uhrzeit','am + Tag · um + Uhrzeit'][precision],{month,day,hour,precision});
  },[
    ['@calendar','__ Freitag habe ich Zeit.','Am|Im|Um','Tag → am'],
    ['@breakfast','Wir frühstücken __ acht Uhr.','um|am|im','Uhrzeit → um'],
    ['@meadow','__ Mai blüht der Garten.','Im|Am|Um','Monat → im']
  ],[3,0,2,0]);

const dativeTrips=[
  ['aus','aus dem Haus','aus der Schule','kommt','@village','@book'],
  ['bei','bei dem Arzt','bei der Ärztin','ist','@doctor','lena'],
  ['mit','mit dem Bus','mit der Bahn','fährt','@bus','@train'],
  ['nach','nach dem Kurs','nach der Arbeit','lernt','book','@office'],
  ['seit','seit einem Monat','seit einer Woche','lernt','@calendar','@calendar'],
  ['von','von dem Markt','von der Arbeit','kommt','@market','@office'],
  ['zu','zu dem Bahnhof','zu der Schule','geht','@train','@book']
];
lesson(33,'Begleite Lena. Was folgt auf die Präposition?|Follow Lena. What follows the preposition?|Suis Lena. Que met-on après la préposition ?|Mfuate Lena. Nini hufuata kihusishi?',
  [group('aus|bei|mit|nach|seit|von|zu'),group('der oder das|die')],(i,f)=>{
    const [prep,a,b,verb,pic1,pic2]=dativeTrips[i],phrase=f?b:a;
    const short=phrase.replace('bei dem','beim').replace('von dem','vom').replace('zu dem','zum').replace('zu der','zur');
    return demo('Lena '+verb+' {d:'+short+'}'+(i===4?' Deutsch':'')+'.',
      phrase===short?prep+' + Dativ':phrase+' → '+short,pairs('lena',f?pic2:pic1));
  },[
    ['@bus','Ich fahre mit __ Bus.','dem|den|der','mit + Dativ · der → dem'],
    ['@pharmacy','Ich gehe __ Apotheke.','zur|zum|ins','zu der → zur'],
    ['@calendar','Er lernt seit __ Woche Deutsch.','einer|eine|einen','seit + Dativ · die → einer']
  ],[2,0]);

const through=[
  ['für','Das Geschenk ist','den Mann','die Frau','das Kind','opa','lena','mia'],
  ['um','Wir laufen','den Tisch','die Schule','das Haus','table','@book','@village'],
  ['durch','Wir gehen','den Park','die Stadt','das Haus','@garden','@street','@village'],
  ['ohne','Mia kommt','den Ball','die Tasche','das Buch','ball','bag','book'],
  ['gegen','Der Ball rollt','den Stuhl','die Tür','das Fenster','chair','@room','window']
];
lesson(34,'Probiere FUDOG aus. Wann wird aus „der“ ein „den“?|Try FUDOG. When does “der” become “den”?|Essaie FUDOG. Quand « der » devient-il « den » ?|Jaribu FUDOG. “der” inabadilika kuwa “den” lini?',
  [group('für|um|durch|ohne|gegen'),group('der|die|das')],(i,g)=>{
    const row=through[i];
    return demo(row[1]+' '+marked(row[0])+' {a:'+row[2+g]+'}.',row[0]+' + Akkusativ · '+['der → den','die → die','das → das'][g],row[5+g]);
  },[
    ['ball','Mia kommt ohne __ Ball.','den|dem|der','ohne + Akkusativ'],
    ['@garden','Wir gehen durch __ Park.','den|dem|der','durch + Akkusativ'],
    ['mia','Das Geschenk ist für __ Kind.','das|dem|der','für + Akkusativ · das → das']
  ],[3,0]);

const positions=['auf','unter','neben','vor','hinter','zwischen','in','an','über'];
lesson(35,'Wo ist die Katze? Wähle einen Platz.|Where is the cat? Pick a spot.|Où est le chat ? Choisis une place.|Paka yuko wapi? Chagua mahali.',
  [group(positions.join('|'))],i=>{
    const location=['auf dem Tisch','unter dem Tisch','neben dem Tisch','vor dem Karton','hinter dem Karton','zwischen den Stühlen','im Karton','am Fenster','über dem Tisch'][i];
    return demo('Die Katze '+(i===8?'ist':'sitzt')+' {d:'+location+'}.',
      ['auf + dem','unter + dem','neben + dem','vor + dem','hinter + dem','zwischen + den · Plural','in + dem → im','an + dem → am','über + dem'][i],{place:positions[i]});
  },[
    [{place:'unter',description:'Die Katze sitzt auf dem Boden zwischen den Tischbeinen.'},'Die Katze sitzt __ dem Tisch.','unter|auf|neben','Wo? ↓'],
    [{place:'zwischen',description:'Links und rechts von der Katze steht je ein Stuhl.'},'Die Katze sitzt zwischen __ Stühlen.','den|die|dem','Dativ Plural → den'],
    [{place:'in',description:'Nur der Kopf und die Brust der Katze ragen aus dem Karton.'},'Die Katze sitzt __ Karton.','im|in den|am','in + dem → im'],
    [{place:'hinter',description:'Der Karton verdeckt einen Teil der Katze. Die Katze sitzt außerhalb des Kartons.'},'Die Katze sitzt __ dem Karton.','hinter|vor|auf','Der Karton ist vorn.']
  ],[1]);

// A diary in two tenses, then linking main clauses
lesson(25,'Blättere von heute zu gestern.|Turn the page from today to yesterday.|Passe d’aujourd’hui à hier.|Geuza ukurasa kutoka leo hadi jana.',
  [cast,group('heute|gestern'),group('sein|haben')],(p,past,h)=>{
    const now=form(h?'haben':'sein',p),then=form(h?'hatte':'war',p);
    return demo((past?'Gestern':'Heute')+' '+marked(past?then:now)+' '+persons[p]+(h?' Besuch.':' im Garten.'),
      now+' → '+then,h?'@friends':'@garden');
  },[
    ['@sleep','Gestern __ ich müde.','war|bin|waren','ich bin → ich war'],
    ['kids','Früher __ ihr mehr Zeit.','hattet|hatten|habt','ihr habt → ihr hattet'],
    ['@garden','Wir __ gestern im Garten.','waren|war|sind','wir sind → wir waren']
  ],[0,1,0]);

const diary=[
  ['kochen','Suppe','gekocht','@cooking','koche|kochst|kocht|kochen|kocht|kochen'],
  ['lesen','ein Buch','gelesen','book',forms.lesen],
  ['einkaufen','Obst','eingekauft','@market','kaufe|kaufst|kauft|kaufen|kauft|kaufen'],
  ['lernen','Deutsch','gelernt','@library',forms.lernen]
];
lesson(26,'Was ist schon passiert? Wechsle ins Perfekt.|What has already happened? Switch to the perfect tense.|Que s’est-il passé ? Passe au parfait.|Nini kimetokea tayari? Tumia wakati wa Perfekt.',
  [group('kochen|lesen|einkaufen|lernen','@cooking book @market @library'),group('jetzt|schon passiert'),group('ich|du|wir|ihr')],(a,past,person)=>{
    const [inf,obj,part,pic,forms]=diary[a],p=[0,1,3,4][person];
    const finite=past?form('haben',p):split(forms)[p];
    const end=past?' {t:'+part+'}':a===2?' {t:ein}':'';
    return demo(subject(p)+' {v:'+finite+'} '+obj+end+'.',inf+' → '+(past?finite+' … '+part:finite+(a===2?' … ein':'')),pic);
  },[
    ['@cooking','Ich habe Suppe __.','gekocht|kochen|koche','kochen → ge + koch + t'],
    ['book','Mia __ ein Buch gelesen.','hat|habe|haben','Mia → sie hat'],
    ['@market','Wir haben Obst __.','eingekauft|geeinkauft|einkaufen','ein + ge + kauf + t']
  ],[2,1,0]);

const links=[
  ['Lena {v:kocht}', 'Mia {v:deckt} den Tisch','Kato {v:hat} keinen Hunger','Opa {v:bestellt} Pizza','alle {v:haben} Hunger'],
  ['Wir {v:gehen} ins Kino','Mia {v:kommt} mit','Opa {v:bleibt} zu Hause','wir {v:bleiben} zu Hause','es {v:regnet}']
];
lesson(44,'Verbinde die Sätze. Wie geht die Geschichte weiter?|Join the sentences. How does the story continue?|Relie les phrases. Quelle suite pour l’histoire ?|Unganisha sentensi. Hadithi inaendeleaje?',
  [group('Abendessen|Kino','@meal @cinema'),group('und|aber|oder|denn')],(scene,i)=>{
    const word=['und','aber','oder','denn'][i],row=links[scene];
    return demo(row[0]+(i%2?', ':' ')+marked(word)+' '+row[i+1]+'.',
      '0 · '+word+'   →   '+['zusammen','Gegensatz','Auswahl','Grund'][i],scene?['mia','opa','@room','@rain'][i]:['mia','kato','opa','@meal'][i]);
  },[
    ['@rain','Ich bleibe zu Hause, __ es regnet. (Grund)','denn|oder|aber','Grund → denn'],
    ['@cinema','Lena geht ins Kino, __ Kato bleibt hier. (Gegensatz)','aber|denn|und','Gegensatz → aber'],
    ['tea','Trinkst du Tee __ möchtest du Saft? (Auswahl)','oder|aber|denn','Auswahl → oder'],
    ['@meal','Kato kocht __ Mia hilft ihm. (zusammen)','und|denn|aber','zusammen → und']
  ]);

// Shared controls. Only original German model sentences go to the dictionary and voice.
const strings={
  start:'Ausprobieren|Try it|À toi de jouer|Jaribu',
  reset:'Zurücksetzen|Reset|Réinitialiser|Anza upya',
  check:'Was passt in die Lücke?|What belongs in the gap?|Que manque-t-il ?|Nini kinafaa kujaza pengo?',
  reveal:'Lösung zeigen|Reveal the answer|Voir la réponse|Onyesha jibu',
  again:'Noch einmal|Try again|Réessayer|Jaribu tena',
  right:'Richtig!|Correct!|Bravo !|Sahihi!',
  hint:'Tipp|Hint|Indice|Kidokezo',
  next:'Weiter|Next|Suivant|Endelea',
  hide:'Markierungen verdecken|Hide highlighted parts|Cacher les passages marqués|Ficha sehemu zilizotiwa alama',
  show:'Alle zeigen|Show all|Tout afficher|Onyesha zote',
  test:'Abfragen|Test yourself|Se tester|Jipime',
  guide:'Tippe auf eine Lücke, um die Lösung zu sehen.|Tap a gap to check your answer.|Touche un blanc pour voir la réponse.|Gusa nafasi ili uone jibu.',
  build:'Satz nachbauen|Rebuild the sentence|Reconstruire la phrase|Unda sentensi tena',
  order:'Tippe die Teile in der Reihenfolge aus dem Beispiel an.|Tap the parts in the order shown in the example.|Touche les groupes dans l’ordre de l’exemple.|Gusa sehemu kwa mpangilio wa mfano.',
  back:'Zum Beispiel|Back to example|Revoir l’exemple|Rudi kwa mfano',
  review:'Einzeln ansehen|One at a time|Un par un|Moja baada ya nyingine'
};
const objects=new Set('apple book ball flower dog bird tabby butterfly table box paper tea berry lemon'.split(' '));
const props=new Set('bag phone shoes window chair cat bananas'.split(' '));
const scene=id=>id.startsWith('@');
const face=id=> !scene(id) && !props.has(id) && !objects.has(id) && !id.includes('-');
export function imagePath(id) {
  if(scene(id)) return 'assets/grammar/'+id.slice(1)+'.webp';
  return 'assets/grammar/'+(objects.has(id)||id.includes('-')?'a1/':'roles/')+id+'.webp';
}
const image=id=>`<img alt="" draggable="false" loading="lazy" decoding="async" src="${imagePath(id)}">`;
function picture(id) {
  const ids=id.split('+');
  if (face(id)) return `<span class="pp-face${ids.length>1?' pp-pair':''}">${ids.map(image).join('')}</span>`;
  return `<span class="a1-${scene(id)?'scene':'object'}">${image(id)}</span>`;
}
const icons={
  audio:'M11 4 5.5 9H2v6h3.5L11 20z M15 8a6 6 0 0 1 0 8 M18 4a11 11 0 0 1 0 16',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  next:'M4 12h16m-7-7 7 7-7 7',
  down:'M12 4v16m-7-7 7 7 7-7'
};
const svg=id=>`<svg class="lic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
function locationPicture(place) {
  const furniture=({in:'box',hinter:'box',vor:'box',zwischen:'chair',an:'window'})[place]||'table';
  return `<span class="a1-room" data-place="${place}">
    <span class="a1-furniture">${image(furniture)}</span>
    ${place==='zwischen'?'<span class="a1-other">'+image('chair')+'</span>':''}
    <span class="a1-cat">${image('tabby')}</span></span>`;
}
function artwork(art) {
  if (typeof art==='string') return picture(art);
  if (art.left) return `<span class="a1-pair">${picture(art.left)}${svg('next')}${picture(art.right)}</span>`;
  if (art.repeat) return `<span class="a1-count" data-total="${art.count}">${image(art.repeat).repeat(art.count)}</span>`;
  if (art.place) return locationPicture(art.place);
  if (art.month) {
    const {precision,day,month,hour}=art;
    return `<span class="a1-date"><b>${['Monat','Tag','Uhrzeit',day][precision]}</b><strong>${[month,day,hour+':00',hour+':00'][precision]}</strong></span>`;
  }
  if ('switch' in art) {
    const {switch:i,off}=art;
    return `<span class="a1-state" data-thing="${i}" data-off="${off}">
      ${picture(['@lamp','window','lena','@shop'][i])}
      ${i===3?'<b>'+(off?'geschlossen':'geöffnet')+'</b>':''}</span>`;
  }
  return `<span class="a1-neg" data-no="${art.no}">${picture(art.pic)}</span>`;
}
const find=(el,sel)=>el.querySelector(sel);
const list=(el,sel)=>[...el.querySelectorAll(sel)];
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
function node(parent, tag, cls, html='') {
  const el=parent.ownerDocument.createElement(tag);
  el.className=cls;
  if (tag==='button') el.type='button';
  el.innerHTML=html;
  return el;
}
function audioLine(container,text,ctx) {
  let line=find(container,'.pp-line');
  if (!line) {
    container.innerHTML='<span class="pp-line" aria-live="polite" aria-atomic="true" lang="de"></span>'+ctx.sayBtn(text);
    line=find(container,'.pp-line');
    find(container,'[data-say]').innerHTML=svg('audio');
  }
  line.innerHTML=text.split('\n').map(ctx.fmt).join('<br>');
  find(container,'[data-say]').dataset.say=text.replace(/\{[ndaevt]:([^}]*)\}/g,'$1').replaceAll('\n',' ');
}
function interactivePanel(section,lesson,ctx) {
  const {H,t,lang,n}=ctx;
  const root=node(section,'div','gr-cream pp a1-lab',`
    <div class="a1-head"><h3 lang="${lang}">${H(lesson.prompt[ctx.language])}</h3>
      <button type="button" class="a1-reset" lang="${lang}" title="${t('reset')}" aria-label="${t('reset')}">${svg('reset')}</button></div>
    <div class="a1-inputs"></div>
    <div class="a1-result">
      <div class="a1-art" aria-hidden="true"></div>
      <div class="a1-output"><div class="a1-rule"></div><div class="pp-audio"></div></div>
    </div>`);
  root.dataset.lesson=n;
  const choices=lesson.initial.slice();
  // The meaning of these switches depends on the picture selected above.
  function updateLabels() {
    let names;
    if(n===17) {
      const [a,b]=animals[choices[0]].label.split(' & ');
      names=[a+' → '+b,b+' → '+a];
    } else if (n===48) names=[['an','aus'],['auf','zu'],['da','weg'],['auf','zu']][choices[0]];
    if(names) list(rows[1],'b').forEach((b,i)=>b.textContent=names[i]);
  }
  const rows=lesson.controls.map((options,rowIndex)=>{
    const illustrated=options.some(x=>x.pic);
    const row=node(root,'div',illustrated?'a1-row a1-pictures':'a1-row a1-options');
    row.dataset.count=options.length;
    row.style.setProperty('--columns',options.length);
    options.forEach(({label,pic},index)=>{
      const button=node(row,'button','a1-option',(pic?picture(pic):'')+'<b>'+H(label)+'</b>');
      button.onclick=()=>{
        if(n===49 && !rowIndex) choices[1]=-1;
        choices[rowIndex]=index;
        update();
      };
      row.append(button);
    });
    find(root,'.a1-inputs').append(row);
    return row;
  });
  function update(){
    rows.forEach((row,k)=>{
      [...row.children].forEach((button,i)=>pressed(button,choices[k]===i));
      if (n===32 && k) row.hidden=![[1],[2],[3],[2,3]][choices[0]].includes(k);
    });
    updateLabels();
    const {line,rule,art,verdict}=lesson.render(...choices);
    const gallery=find(root,'.a1-art');
    const key=JSON.stringify(art);
    if(gallery.dataset.art!==key) {
      gallery.dataset.art=key;
      gallery.innerHTML=artwork(art);
    }
    const ruleBox=find(root,'.a1-rule');
    ruleBox.textContent=rule;
    if (n===49) {
      ruleBox.setAttribute('role','status');
      if(verdict)ruleBox.prepend(node(ruleBox,'b','',t(verdict)+' · '));
      [...rows[1].children].forEach((button,i)=>{
        if(i!==choices[1]) delete button.dataset.correct;
        else button.dataset.correct=String(verdict==='right');
      });
    }
    audioLine(find(root,'.pp-audio'),line,ctx);
    root.dispatchEvent(new root.ownerDocument.defaultView.Event('explanationchange'));
  }
  root.explanation={
    state(){
      const {line,rule,art,verdict}=lesson.render(...choices);
      const options=rows.map(row=>row.hidden?[]:[...row.querySelectorAll('b')].map(b=>b.textContent));
      const labels=options.map((row,i)=>row[choices[i]]||'');
      return {n:Number(n),index:choices[0],title:lesson.prompt[0],options,labels,indices:[...choices],
        line,rule,art,verdict,after:line.replace(/\{[a-z]:([^}]+)\}/g,'$1'),label:labels.filter(Boolean).join(' · '),view:1};
    },
    select({row,index}){if(!rows[row]?.hidden)rows[row]?.children[index]?.click();}
  };
  find(root,'.a1-reset').onclick=()=>{choices.splice(0,choices.length,...lesson.initial);update();};
  update();
  return root;
}

function quizPanel(section,lesson,ctx) {
  const {t,lang,H}=ctx, checks=lesson.checks;
  const root=node(section,'div','gr-cream pp a1-practice',`
    <div class="a1-head"><h3 lang="${lang}">${t('check')}</h3><span class="a1-progress"></span></div>
    <div class="a1-result">
      <div class="a1-art" aria-hidden="true"></div>
      <div class="a1-output">
        <div class="a1-cloze" aria-live="polite"></div>
        <div class="a1-row a1-options"></div>
      </div>
    </div>
    <div class="a1-feedback"><span role="status"></span><button class="pp-action" type="button" lang="${lang}" hidden></button></div>`);
  const gap=find(root,'.a1-cloze'),answers=find(root,'.a1-options');
  const feedback=find(root,'[role="status"]'),next=find(root,'.pp-action');
  let index=0;
  function show(){
    const [pic,prompt,options,clue,context]=checks[index],words=split(options);
    const [before,after]=prompt.split('__');
    if (context) {
      let brief=find(root,'.gx-brief');
      if (!brief) {
        root.classList.add('gx-check');
        brief=node(root,'div','gx-brief');
        gap.before(brief);
      }
      brief.textContent=context;
    }
    const solution=words[0];
    const offset=(ctx.n+index)%words.length;
    find(root,'.a1-progress').textContent=(index+1)+' / '+checks.length;
    const art=find(root,'.a1-art');
    art.innerHTML=artwork(pic);
    if(pic.description){
      art.removeAttribute('aria-hidden');
      art.setAttribute('role','img');
      art.setAttribute('aria-label',pic.description);
      art.lang='de';
    }else{
      art.setAttribute('aria-hidden','true');
      art.removeAttribute('role');
      art.removeAttribute('aria-label');
    }
    gap.innerHTML='<span class="pp-line">'+ctx.fmt(before)+'<span class="pp-gap">…</span>'+ctx.fmt(after)+'</span>';
    answers.replaceChildren();
    feedback.textContent='';
    next.hidden=true;
    next.innerHTML=(index+1===checks.length?t('again')+svg('reset'):t('next')+svg('next'));
    for (let j=0;j<words.length;j++) {
      const word=words[(j+offset)%words.length];
      const button=node(answers,'button','a1-option','<b>'+H(word)+'</b>');
      button.onclick=()=>{
        if(!next.hidden) return;
        const ok=word===solution;
        button.dataset.correct=String(ok);
        feedback.innerHTML='<b lang="'+lang+'">'+t(ok?'right':'hint')+'</b> · '+H(context&&ok?solution:clue);
        if (!ok) return;
        const spoken=(before+(word==='∅'?'':word)+after).replace(/\s*\([^)]*\)/g,'').replace(/\s+/g,' ').trim();
        find(gap,'.pp-gap').replaceWith(node(gap,'span','cs e',H(word)));
        gap.insertAdjacentHTML('beforeend',ctx.sayBtn(spoken));
        find(gap,'[data-say]').innerHTML=svg('audio');
        list(answers,'button').forEach(b=>b.setAttribute('aria-disabled','true'));
        next.hidden=false;
      };
      answers.append(button);
    }
  }
  next.onclick=()=>{
    index=(index+1)%checks.length;
    show();
    find(answers,'button').focus({preventScroll:true});
  };
  show();
  return root;
}

// Work on the actual lesson nodes. Preserve original dictionary targets, notes
// and language spans when a learner opens an example or uncovers a word.
function revealMode(container,targets,ctx,table=false,whole=false){
  if(!targets.length) return;
  const {lang,t}=ctx;
  const bar=node(container,'div','pp pp-recall a1-recall');
  const toggle=node(bar,'button','pp-action');
  const hint=node(bar,'span','',t('guide'));
  bar.lang=lang;
  const targetsByGap=targets.map(el=>{
    const gap=node(container,'button','pp-blank a1-gap','…');
    gap.setAttribute('aria-label',t('reveal'));
    gap.lang=lang;
    // Table cells must remain table cells. Only move the contents.
    const original=table?node(el,'span','a1-cell'):el;
    if (table){ original.append(...el.childNodes);el.append(original); }
    gap.onclick=()=>{
      gap.replaceWith(original);
      const remaining=find(container,'.a1-gap');
      if(!remaining) set(false);
      (remaining||toggle).focus({preventScroll:true});
    };
    return {gap,original};
  });
  function set(on) {
    pressed(toggle,on);
    toggle.textContent=t(on?'show':table||whole?'test':'hide');
    hint.hidden=!on;
    for (const {gap,original} of targetsByGap) {
      if(on) original.replaceWith(gap);
      else gap.replaceWith(original);
    }
  }
  toggle.onclick=()=>set(toggle.getAttribute('aria-pressed')!=='true');
  set(false);
  bar.append(toggle,hint);
  container.before(bar);
}

function browseCards(cards,ctx){
  const all=list(cards,':scope > .gr-c2');
  if(all.length<2) return;
  const labels=all.map(el=>find(el,'.tt')?.textContent.trim());
  if(labels.some(x=>!x)) return;
  const bar=node(cards,'div','pp a1-browse');
  const tabs=node(bar,'div','a1-row a1-options');
  const show=node(bar,'button','a1-all',ctx.t('show'));
  show.lang=ctx.lang;
  let chosen=0;
  const open=i=>{
    if(i>=0) chosen=i;
    all.forEach((el,j)=>{
      el.hidden=i>=0&&i!==j;
      pressed(tabs.children[j],i===j);
    });
    cards.classList.toggle('a1-single',i>=0);
    show.textContent=ctx.t(i<0?'review':'show');
    show.onclick=()=>open(i<0?chosen:-1);
  };
  labels.forEach((label,i)=>{
    const b=node(tabs,'button','a1-option');
    b.textContent=label;
    b.lang=find(all[i],'.tt [lang]')?.lang||'de';
    b.onclick=()=>open(i);
    tabs.append(b);
  });
  bar.append(tabs,show);
  cards.before(bar);
  open(0);
}

function rebuild(model,ctx){
  const words=list(model,'.gr-slot>span').map(el=>el.textContent.trim()).filter(Boolean);
  if(words.length<2||words.length>8)return;
  const {t,lang}=ctx;
  const bar=node(model,'div','pp a1-sort');
  const toggle=node(bar,'button','pp-action',t('build'));
  toggle.lang=lang;
  const activity=node(bar,'div','a1-sort-body',`<p lang="${lang}">${t('order')}</p>
    <div class="a1-made pp-line" aria-live="polite"></div><div class="a1-row a1-options"></div>
    <span role="status" lang="${lang}"></span>`);
  const pool=find(activity,'.a1-row'), output=find(activity,'.a1-made'),feedback=find(activity,'[role="status"]');
  function set(on) {
    model.hidden=on;
    activity.hidden=!on;
    pressed(toggle,on);
    toggle.textContent=t(on?'back':'build');
    if(!on)return;
    pool.replaceChildren(); output.textContent='…';feedback.textContent='';
    let pos=0;
    for(const word of [...words.slice(1),words[0]]){
      const button=node(pool,'button','a1-option');
      button.textContent=word;
      button.onclick=()=>{
        if(word!==words[pos]) {
          button.dataset.correct='false';
          feedback.textContent=t('hint')+' · '+words[pos];
          return;
        }
        button.disabled=true;
        button.dataset.correct='true';
        output.textContent=words.slice(0,++pos).join(' ');
        feedback.textContent=pos===words.length?t('right'):'';
        (find(pool,'button:not(:disabled)')||toggle).focus({preventScroll:true});
      };
      pool.append(button);
    }
  }
  toggle.onclick=()=>set(activity.hidden);
  set(false);
  bar.append(toggle,activity);
  model.before(bar);
}

export function enhance(page, {n,lang='de',fmt,H,sayBtn,activity}){
  const lesson=activity||lessons.get(n),section=find(page,'#grs-v');
  if(!lesson||!section||section.dataset.a1Lesson) return;
  // Direct explanation blocks only. Never traverse a media host or a graded exercise.
  const panels=list(section,':scope > .gr-cream:not([data-film-host]), :scope > .gr-concept > .gr-cream');
  const block=panel=>panel.closest('.gr-concept')||panel;
  if(!panels.length) return;
  const language=Math.max(0,['de','en','fr','sw'].indexOf(lang));
  const t=key=>split(strings[key])[language];
  const ctx={n,lang,fmt,H,sayBtn,language,t};
  const lab=activity ? activity.mount(section,ctx,{node,picture,image,artwork,svg,pressed,audioLine}) :
    interactivePanel(section,lesson,ctx);
  const quiz=quizPanel(section,lesson,ctx);
  section.dataset.a1Lesson=n;
  const intro=find(page,'.gr-hero .gr-intro');
  if(intro){
    const link=node(intro,'a','pp-start a1-start',`<span>${['lena','mia','opa'].map(image).join('')}</span><b lang="${lang}">${t('start')}</b>${svg('down')}`);
    link.href=activity?'#grs-x':'#grs-v';
    link.dataset.jump='';
    link.onclick=()=>section.classList.remove('closed');
    intro.after(link);
  }
  block(panels[0]).before(lab);
  block(panels[Math.min(1,panels.length-1)]).after(quiz);
  panels.forEach(panel=>{
    if(panel.classList.contains('gr-ref'))return;
    const cards=find(panel,':scope > .gr-cards2');
    if(cards) browseCards(cards,ctx);
    const slots=find(panel,':scope > .gr-slots');
    if(slots) rebuild(slots,ctx);
    const table=find(panel,':scope > .gr-tblw > .gr-grid');
    if(table){
      const cells=list(table,'tbody tr > td:not(:first-child)').filter(td=>td.textContent.trim()&&!find(td,'button,input,a'));
      if(cells.length) revealMode(table.parentElement,cells,ctx,true);
    }
  });
  const examples=find(page,'#grs-b .gr-exs');
  if(examples){
    const marked=list(examples,'li .s .cs').filter(el=>el.textContent.trim()&&!el.parentElement.closest('.cs'));
    if(marked.length) revealMode(examples,marked,ctx);
    else if(activity) revealMode(examples,list(examples,'li > .s'),ctx,false,true);
    list(examples,'.gr-say i[data-lucide="volume-2"]').forEach(el=>el.outerHTML=svg('audio'));
  }
}
