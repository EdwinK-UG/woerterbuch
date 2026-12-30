// Chapters follow the learner’s course order. Cue IDs refer to the existing
// A1 recording. Each clip pairs one idea with an immediate check and replay.
const LIV_UNITS = {
  3: {
    world:'breakfast',topic:'Sein, haben and other special verbs',
    goal:'Use sein to describe yourself and haben to say what you have.',
    example:'Ich bin müde. Ich habe Hunger.',
    opening:'o02 e02',
    clips:[
      ['Forms of sein','ich bin · du bist','e03','Match sein to the person at breakfast.','Du ___ heute früh wach.','bist|bin|seid','e03'],
      ['Meet Sepp','sein for introductions','o03 e05','Listen for the same verb in his name, hometown and job.','Ich ___ Bäcker.','bin|bist|habe','e05'],
      ['At the table','haben · hast · hat','e06','Use haben for hunger and time. Listen for the missing b.','___ du Zeit?','Hast|Habt|Bist','e06'],
      ['Surprise guests','das ist · das sind','o04 e09','Count the people Sepp introduces after das.','Das ___ meine Freunde.','sind|ist|seid','e09'],
      ['Coffee, please','mögen · möchten','h02 o05 o06 e11','Separate what Sepp likes from what he would like to order.','I’d like a coffee. Ich ___ einen Kaffee, bitte.','möchte|magst|möchten','e11'],
      ['Guess the day','wissen · to know','h03 o07 e13','Listen to Sepp use wissen for a fact.','___ du das?','Weißt|Wisst|Weiß','e13'],
      ['The surprise','tun · to do','o08 o09 e14 h04','He asks one guest, then the whole group. What changes?','Was ___ ihr da?','tut|tust|tun','e14']
    ],
    closing:'h05 o10 e20', review:'e03 e06 e09 e10 e11 e13 e14 e07 e12 e20',
    rules:{u5:'e05',u3:'e03',u6:'e06',u4:'e15',u1:'e05',u2:'e11',u7:'e10',u8:'e13',u9:'e14',t1:'e21'},
    speaking:'Say that the same thing is true for you.'
  },
  4: {
    world:'bicycle',topic:'Verbs that change their vowel',
    goal:'Change the vowel for du and er, sie or es in verbs like fahren.',
    example:'Ich fahre. Du fährst. Sie fährt.',
    opening:'l01 a01 l02 e02',
    clips:[
      ['A cake on wheels','fahren → fährt','h01 e05','Listen for the two people who get an umlaut.','Lena ___ mit dem Rad.','fährt|fahrt|fährst','e05'],
      ['Helping hands','e → i','h02 e06','Which vowel changes when one friend helps?','Du ___ Lena.','hilfst|helft|helfst','e06'],
      ['Find the address','e → ie','l03 a02 e08','Listen for the long vowel in liest.','Anton ___ die Adresse.','liest|lest|lese','e08'],
      ['Run to the train','au → äu','a03 e09','Only the first letter of au gets the dots.','Er ___ zum Zug.','läuft|lauft|läufst','e09'],
      ['Off it goes','abfahren · einladen','l04 e10 e11','The prefix travels to the end. The vowel changes in the verb.','Der Zug ___ ab.','fährt|fahrt|fahre','e10'],
      ['Hold on tight','halten · werden','a04 e12 h03 e13','Listen for the single t at the end of hält.','Lena ___ das Rad.','hält|haltet|hältst','e12'],
      ['At the party','essen · schlafen','e14 h04','Listen for isst at the cake table and schläft beside the baby.','Du ___ die Kirsche.','isst|esst|esse','e14']
    ],
    closing:'l05 e18', review:'e03 e05 e06 e08 e14 e09 e10 e19 e12 e09',
    rules:{u5:'e19',u1:'e05',u2:'e06',u6:'e09',u3:'e17',u7:'e11',u4:'e10',t1:'e20'},
    speaking:'Change a sentence about yourself into one about him.'
  },
  5: {
    world:'station',
    topic:'W-questions',
    goal:'Start a question with the word for the detail you need, then put the verb second.',
    example:'Wer sucht Mia? Wen sucht Mia?',
    opening:'o01 l01 l02 o02 e03',
    clips:[
      ['Who makes the call?', 'wer · wen', 'o03 e04 a01 e05',
        'Use wer for the caller and wen for the person they call.',
        '___ ruft Mia an? – Ihren Opa.', 'Wen|Wer|Wann', 'e04'],
      ['Follow the train', 'wo · woher · wohin', 'o04 a02 e06',
        'Use wo for a location, woher for the starting point and wohin for the destination.',
        '___ fährt der Bus? – Zum Bahnhof.', 'Wohin|Woher|Wo', 'e06'],
      ['Ask for the exact time', 'wann · um wie viel Uhr', 'o05 a03 l03 a04 e08',
        'Keep um wie viel Uhr together at the start to ask for a clock time.',
        '___ fährt der Zug ab? – Um acht Uhr.', 'Um wie viel Uhr|Wie viel Uhr|Wie lange', 'e08'],
      ['Put the verb second', 'wie lange + verb', 'e09',
        'Wie lange takes the whole first position, so the verb comes right after lange.',
        'Wie lange ___ in Wien?', 'bleibst du|du bleibst|bleiben du', 'e09'],
      ['Snacks for the journey', 'wie viel · wie viele', 'o06 l04 e11',
        'Ask wie viele for things you can count and wie viel for an amount or a price.',
        'Wie ___ Äpfel brauchen wir?', 'viele|viel|vielen', 'e11'],
      ['A present for Mia', 'was + haben', 'l05 a05 e12',
        'Ask about the thing with was and leave gekauft at the end.',
        '___ hat Anton am Kiosk gekauft? – Eine Zeitung.', 'Was|Wer|Wie', 'e12'],
      ['The barking suitcase', 'warum · wie', 'o08 a06 e14 l07 a07',
        'Use warum to ask for a reason and wie heißt er to ask for a name.',
        '___ bellt Bello? – Er hat Hunger.', 'Warum|Wie alt|Wohin', 'e14']
    ],
    closing:'e15 e18',
    review:'e03 e04 e06 e06 e10 e11 e11 e08 e14 e15',
    rules:{u5:'e17',u2:'e17',u3:'e09',u6:'e15',u4:'e17',u1:'e06',u7:'e17',t1:'e18'},
    speaking:'Imagine you missed one detail. Start with Entschuldigung and ask for just that detail.',
  },
  6: {
    world:'ferry',
    topic:'Yes/no questions',
    goal:'Put the verb first to ask a yes/no question and answer with ja, nein or doch.',
    example:'Du fährst mit. Fährst du mit?',
    opening:'l01 l02 e03',
    clips:[
      ['Waiting at the gate', 'verb + subject', 'e04 h01 l03',
        'Start with the verb that matches the person, then say who you are asking about.',
        '___ du auf den Bus?', 'Wartest|Warte|Warten', 'e04'],
      ['The last ferry', 'ist das · habt ihr', 'a02 h02 l04 e06',
        'Bring ist or habt to the front to turn a statement into a question.',
        '___ ihr noch Geld für die Fähre?', 'Habt|Hast|Haben', 'e06'],
      ['Paying by card', 'kann ich … zahlen', 'l05 h03 e07',
        'Put kann first and leave the action in its dictionary form at the end.',
        'Kann ich hier ein Ticket ___?', 'kaufen|kaufe|kaufst', 'e07'],
      ['Is it leaving?', 'abfahren · fährt … ab', 'e08',
        'When abfahren starts a question, move fährt to the front and keep ab at the end.',
        '___ der Bus schon ab?', 'Fährt|Fahren|Abfährt', 'e08'],
      ['The missing ticket', 'ja · nein · keine', 'l06 e09 e10 a03',
        'Answer nein if you have no ticket, even when the question already includes keine.',
        'Hast du keine Fahrkarte? – ___, ich habe keine.', 'Nein|Doch|Ja', 'e10'],
      ['Disagree with doch', 'nicht · kein · doch', 'e11 l07 e12 a04',
        'Use doch to correct a negative assumption, then say what is true.',
        'Bist du nicht hungrig? – ___, ich bin sehr hungrig!', 'Doch|Nein|Ja', 'e11'],
      ['Ask for help', 'könntet ihr · würden Sie', 'l08 a05 h04 e15',
        'Choose könntet ihr for two friends or könnten Sie for a stranger.',
        '___ ihr mir bitte helfen?', 'Könntet|Könnten|Könntest', 'e15']
    ],
    closing:'e17 l09 h05 e19',
    review:'e03 e06 e07 e09 e10 e12 e15 e15 e08 e13',
    rules:{u1:'e03',u5:'e09',u4:'e04',u6:'e03',u3:'e03',u7:'e19',u2:'e11',u8:'e14',t1:'e05'},
    speaking:'React with Echt? Then put the verb first to check what you heard.',
  },
  7: {
    world:'piano', topic:'The verb in second position',
    goal:'Start a sentence with a time, a place or a person and keep the verb in second position.',
    example:'Mia singt heute. Heute singt Mia.',
    opening:'l01 a01 l02 e03',
    clips:[
      ['One group, one verb','A whole group','mi01 e05','Treat the people at the start as one group, then choose the verb that fits the group.','Mein Vater und ich ___ um vier.','kommen|kommt|komme','e05'],
      ['At five sharp','Time first','mi02 e06 mi03 e07','Start with the time and listen for the subject just after the verb.','Um fünf ___.','spielen wir|wir spielen|spielt wir','e07'],
      ['Outside the school','Place first','l03 mi04 e08','Say the whole place in one breath before you add the verb.','Neben dem Bus ___.','wartet der Fahrer|der Fahrer wartet|warten der Fahrer','e08'],
      ['A familiar tune','Object first','mi05 e09 e10 mi06','Try putting the music first and the musician just after the verb.','Dieses Stück ___ jeden Tag.','übe ich|ich übe|übt ich','e09'],
      ['Find the concert','W-questions','l04 a02 e12','A question word takes the first position, leaving the second for the verb.','Wann ___?','beginnt die Probe|die Probe beginnt|beginnen die Probe','e12'],
      ['Clear the way','Verb first','a03 l05 e13 l06 e14','Listen for the verb at the start of a yes or no question and a polite instruction.','___ Sie bitte die Tür!','Öffnen|Öffne|Öffnet','e14'],
      ['A new plan','After aber','e15 e16','Start counting after aber and give the first position to heute.','Aber heute ___.','üben wir draußen|wir üben draußen|übt wir draußen','e16']
    ],
    closing:'a04 l07 e21', review:'e03 e07 e08 e09 e12 e13 e14 e16',
    rules:{u1:'e05',u5:'e12',u2:'e19',u6:'e19',u4:'e07',u7:'e07',u8:'e14',u3:'e08',t1:'e11','p2-1':'e12','p2-2':'e13','p2-3':'e05','p2-4':'e05'},
    speaking:'Describe Nadia’s week. Start with the day, then say the verb and the person.'
  },
  8: {
    world:'picnic', topic:'Plural nouns',
    goal:'Form the plural of German nouns. Listen for a new ending or an umlaut.',
    example:'Ein Korb, zwei Körbe. Eine Banane, drei Bananen.',
    opening:'o01 l01 e02',
    clips:[
      ['Inside the basket','No new ending','e04','Look inside the word for an umlaut even when the ending stays the same.','Ein Garten, zwei ___.','Gärten|Gartens|Garten','e04'],
      ['Bags for the choir','The ending -nen','o02 e07','Keep both n’s in the plural of a word like Sängerin.','Eine Freundin, drei ___.','Freundinnen|Freundinen|Freundins','e07'],
      ['Take a seat','The ending -e','l02 e08','Listen for two changes together, an umlaut in the middle and an e at the end.','Ein Korb, zwei ___.','Körbe|Korbe|Körber','e08'],
      ['A village on a cake','The ending -er','o03 e09','Try adding -er and changing the vowel in the same word.','Ein Buch, vier ___.','Bücher|Buche|Buchs','e09'],
      ['Tiny cars','The ending -s','l03 e10 o04 l04','Listen for the short s after the final vowel in many borrowed words.','Ein Kino, zwei ___.','Kinos|Kino|Kinen','e10'],
      ['A trip to town','Changing -um','e12','Try replacing -um with -en in Zentrum, just as you heard with Museum.','Ein Zentrum, zwei ___.','Zentren|Zentrums|Zentrumen','e12'],
      ['One or many?','Plural only','e13','Which word already names a group and has no ordinary singular form?','Das Wort „___“ gibt es nur im Plural.','Eltern|Mehl|Milch','e13']
    ],
    closing:'o05 l05 e17', review:'e04 e04 e07 e08 e09 e10 e12 e13',
    rules:{u2:'e04',u1:'e14',u5:'e16',u3:'e13',u6:'e13',u4:'e15'},
    speaking:'Say the number and the plural noun together. Then order the items politely.'
  },
  9: {
    world:'lost-property', topic:'Noun gender · der, die or das?',
    goal:'Use a noun’s meaning and ending as clues to its gender.',
    example:'Der Stift, die Karte, das Heft.',
    opening:'a01 l01 e02',
    clips:[
      ['Which vehicle?','Cars and motorbikes','e03 e04','Check whether the brand on the key belongs to a car or a motorbike.','Das ist ein Auto. Hier steht ___ Audi.','der|die|das','e03'],
      ['A paper clue','The ending -ung','a02 e06','Read the last three letters of the noun before you pick an article.','Wo ist ___ Einladung?','die|das|der','e06'],
      ['A name badge','Jobs ending in -in','e07 l02 a03','Listen for the ending that tells you a woman does the job.','Hier arbeitet ___ Verkäuferin.','die|der|das','e07'],
      ['A tiny cup','-chen and -lein','l03 e08','When you make a noun smaller with -chen, the new ending decides the article.','Da liegt ___ Kärtchen.','das|die|der','e08'],
      ['Date on a photo','Days and months','a04 e10 l04 e12','Say a day of the week together with its article.','Morgen ist ___ erste Freitag im Juni.','der|das|die','e10'],
      ['What does it open?','Compound nouns','a05 e15','A Haustürschlüssel is a kind of key. Use the article of the last noun.','Wo ist ___ Haustürschlüssel?','der|die|das','e15'],
      ['The missing books','Plural labels','l05 e16','Check whether you have one item or several before you look at the ending.','Wo sind ___ kleinen Bücher?','die|der|das','e16']
    ],
    closing:'e18 e21 e22', review:'e03 e04 e06 e08 e10 e12 e15 e16 e07 e05',
    rules:{u1:'e18',u2:'e10',u5:'e17',u3:'e16',u6:'e18',u4:'e11'},
    speaking:'Say each noun with its article. Explain which ending or meaning helped you choose.'
  },
  10: {
    world:'cloakroom', topic:'Definite, indefinite or no article',
    goal:'Introduce a new item, refer to it again and decide when to leave the article out.',
    example:'Da ist eine Jacke. Die Jacke ist grün.',
    opening:'b01 l01 e02',
    clips:[
      ['A coat appears','New or familiar?','e03 e04 b02 l02','Introduce one new object before you say which one it is.','Auf dem Boden liegt ___ Schlüssel.','ein|einen|eine','e03'],
      ['The purple bag','Which one?','e05 l03 e06','Once the listener knows which item you mean, switch to its definite article.','Da liegt eine Karte. ___ Karte ist blau.','Die|Der|Das','e06'],
      ['Find the owner','The accusative','b03 e07 l04 e08','When you use suchen, listen for the extra ending on ein before a masculine noun.','Ich suche ___ Schal.','einen|ein|eine','e07'],
      ['A row of hats','Plural nouns','b04 e11 e12','Leave out the article to introduce several things, then use die to refer back to them.','Ich sehe zwei Taschen. ___ Taschen sind rot.','Die|Eine|Das','e12'],
      ['A glass of water','Things in general','l05 e13 b05 l06 e14','Think of a drink you like in general. You can name it without an article.','Ich trinke gern ___.','Tee|ein Tee|der Tee','e13'],
      ['Meet the magician','Jobs after sein','b06 e15','Try naming your job after ich bin without adding an article.','Was bist du von Beruf? Ich bin ___.','Bäcker|einen Bäcker|Bäckern','e15'],
      ['The rabbit’s hat','After mit','l07 e16 b07 l08 b08','Use the dative after mit to point out exactly who you mean.','Wo ist die Frau mit ___ roten Schal?','dem|den|das','e16']
    ],
    closing:'e18 e22 e23', review:'e03 e04 e07 e08 e11 e13 e15 e16 e15 e12',
    rules:{u5:'e05',u2:'e07',u1:'e09',u6:'e14',u3:'e06',u4:'e20',t1:'e05'},
    speaking:'Imagine a shop assistant shows you something. Give it a compliment using der, die or das.'
  },
};

// A short can skip a longer explanation. Retain the setup of each included
// act and keep the complete story available in the full-film dialog.
function lessonSequence(unit, chapter, film, lines) {
  function clip(title,sub,ids,tip,tasks) {
    const cues=ids.split(' ');
    const acts=[];
    let seconds=0, at=0;
    for (const act of film.acts) {
      const [setup,...beats]=act.beats;
      const selected=beats.filter(beat=>{
        const id=cueOf(beat);
        if (!id || id!==cues[at]) return false;
        seconds+=lines[id].seconds;
        at++;
        return true;
      });
      if (selected.length) acts.push({...act,beats:[setup,...selected]});
    }
    if (at!==cues.length) throw Error('The A1 film has changed');
    return {title,sub,acts,tip,tasks,seconds:Math.round(seconds)};
  }
  const review=unit.review.split(' ');
  const challenge=film.practice.map((item,i)=>({...item,cue:review[i]}));
  return [
    clip(unit.topic,film.start.title,unit.opening,unit.goal,[]),
    ...unit.clips.map(([title,sub,ids,tip,q,choices,cue],i)=>{
      const options=choices.split('|');
      const right=(chapter+i)%options.length;
      options.splice(right,0,options.shift());
      return clip(title,sub,ids,tip,[{kind:'choice',q,options,right,cue}]);
    }),
    clip('Final challenge',unit.topic,unit.closing,'Try the whole chapter. Replay a rule whenever you need it.',challenge)
  ];
}
