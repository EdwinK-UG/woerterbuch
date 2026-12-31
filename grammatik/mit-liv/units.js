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
  11: {
    world:'lobby', topic:'Nicht or kein?',
    goal:'Follow Opa’s suitcase. Listen for what is missing and what simply isn’t true.',
    example:'Ich bin nicht müde. Das ist kein Koffer!',
    opening:'e01 h01 o01 o02 e02',
    clips:[
      ['Wide awake','müde · tired','e03 e04','Put the stop word just before a description.','I’m not tired. Ich bin ___ müde.','nicht|kein|keine','e03'],
      ['Swap the tag','die Tasche · the bag','e05 o03 e06','Big suitcase still names a thing. Turn ein into its negative form.','That’s no big suitcase. Das ist ___ großer Koffer.','kein|nicht|keine','e06'],
      ['No appetite','der Hunger · hunger','h02 e07 o04 e08','Think of einen Koffer. Hunger takes the same n ending after habe.','Ich habe ___ Hunger.','keinen|kein|keinem','e07'],
      ['Empty pockets','das Geld · the money','e09 e11','The label for Geld works like the one for Brot.','No money! Ich habe ___ Geld.','kein|keinen|nicht','e11'],
      ['Wrong place','im Koffer · in the suitcase','h03 e12 o05 e13','Block the place with nicht just before it.','He isn’t sitting in the suitcase. Er sitzt ___ im Koffer.','nicht|kein|keinen','e12'],
      ['Missing keys','der Schlüssel · the key','o06 h04 e14 e15','To rule out the whole search result, let nicht come last.','I can’t find it. Ich finde ihn ___.','nicht|keinen|keine','e14'],
      ['Prove it!','doch · yes, actually','h05 e16 h06 o07 e17','Use the special yes when a negative guess is wrong.','Hat er keinen Hunger? ___, er hat Hunger!','Doch|Nein|Kein','e17']
    ],
    closing:'e20 e23 e24', review:'e03 e04 e07 e08 e12 e13 e16 e17 e11 e14',
    rules:{u5:'e14',u4:'e16',u2:'e09',u6:'e08',u3:'e06',u1:'e13',u7:'e11',t1:'e18'},
    speaking:'Correct a mix-up about what you have or how you feel.'
  },
  12: {
    world:'sign-shop', topic:'Two words, one sign',
    goal:'Help Anton put each sign on the right shop. Look at the last piece first.',
    example:'der Schuh + der Laden → der Schuhladen',
    opening:'e01 a01 l01 e02',
    clips:[
      ['Read from the right','das Futter · animal food','e03 e04','Dog food is still food. The last part brings its article.','Hier ist ___ Hundefutter.','das|die|der','e03'],
      ['Dinner time','das Essen · the meal','e05 e06','Start with the meal. Put the time of day in front.','Dinner is ready! Das ___ ist fertig.','Abendessen|Essenabend|AbendEssen','e06'],
      ['Turn it around','das Glas · the glass','l02 e07 a02 e08','A drinking glass ends in Glas. Water ends in Wasser.','A glass for water. Ein ___.','Wasserglas|Glaswasser|Mineralwasser','e07'],
      ['Coins or purse?','das Geld · money','l03 a03 e09 e10','A purse is a kind of bag. Listen for Tasche at the end.','Where’s the purse? Wo ist die ___?','Geldtasche|Taschengeld|GeldTasche','e09'],
      ['A tiny bridge','die Brille · glasses','l04 e11 e12','Listen between Sonne and Brille for a connecting letter.','Sunglasses! Sonne + ___ + Brille.','n|s|r','e11'],
      ['Inside a long word','der Helm · the helmet','e13 a04 e14','Cover the left pieces. A helmet shop is still a shop.','A bicycle helmet shop. ___ Fahrradhelmladen.','der|das|die','e14'],
      ['Two shops','der Laden · the shop','l05 a05 e16 l06 e18 e19','Only the last piece changes to show two. Listen for Läden.','Two shoe shops. Zwei ___.','Schuhläden|Schuheladen|Schuhladens','e18']
    ],
    closing:'e21 e22 e23 e24', review:'e03 e04 e09 e08 e11 e14 e15 e16 e06 e18',
    rules:{u1:'e04',u2:'e06',u5:'e11',u6:'e12',u4:'e11',u3:'e13',u7:'e03',u8:'e07',u9:'e19',u10:'e09'},
    speaking:'Join two words. Say the new word with its article in a sentence.'
  },
  13: {
    world:'portraits', topic:'Who drew whom?',
    goal:'See who holds the pencil and who appears on the paper. The labels give it away.',
    example:'Der Maler zeichnet den Bäcker.',
    opening:'e01 d01 l01 e02',
    clips:[
      ['Hold the pencil','der Maler · the painter','e03 e04','Ask Wer? to find the artist doing the drawing.','Who draws? Der Maler zeichnet den Bäcker. ___ holds the pencil.','Der Maler|Der Bäcker|Das Bild','e03'],
      ['Inside the picture','der Bäcker · the baker','e05 e06','Ask Wen? for the person in the picture. Listen for the n.','Der Maler zeichnet ___ Bäcker.','den|der|dem','e05'],
      ['Frame the portrait','der Rahmen · the frame','a01 e07 l02 e08','For a masculine object, ein gains an ending.','Ich brauche ___ Rahmen.','einen|ein|einem','e07'],
      ['My frame','das Bild · the picture','e09 e10 a02','Mein follows the same pattern as ein. Look at Rahmen here.','Ich nehme ___ Rahmen.','meinen|mein|meine','e10'],
      ['Swap the order','zeichnet · draws','d02 e12 e13','Der still marks the artist, even at the end.','Den Maler zeichnet ___ Bäcker.','der|den|dem','e12'],
      ['Pick that one','den nehme ich · I’ll take that one','a03 e14 e15','When pointing at a frame, keep the n for the thing you take.','Der Rahmen ist schön. ___ nehme ich!','Den|Der|Dem','e14'],
      ['Give a gift','der Bruder · the brother','l03 e16 e17 d03 e18','Find the thing given, not the person receiving it. Bild keeps das.','Ich gebe meinem Bruder ___ Bild.','das|den|dem','e17']
    ],
    closing:'e21 e22 e23 e24', review:'e03 e06 e07 e08 e12 e14 e10 e18 e17 e12',
    rules:{u2:'e07',u3:'e09',u5:'e07',u6:'e08',u7:'e05',u4:'e12',u1:'e03',u8:'e10',t1:'e07',t2:'e14',t3:'e15'},
    speaking:'Name someone you see and something you would like to buy.'
  },
  14: {
    world:'scarf-stations', topic:'Who gets the scarf?',
    goal:'Follow a scarf from bus to train. Listen for who receives it and how it travels.',
    example:'Ich gebe dem Fahrer den Schal.',
    opening:'e01 l01 a01 e02',
    clips:[
      ['Pass the scarf','der Fahrer · the driver','e03 e04','Ask Wem? for the person getting the scarf. Listen for m.','Ich gebe ___ Fahrer den Schal.','dem|den|der','e03'],
      ['Spot the helper','helfen · to help','e05 e06','Sehen takes den Fahrer. Helping changes the label.','Ich helfe ___ Fahrer.','dem|den|das','e06'],
      ['By train','die Bahn · the train','h01 e07','After mit, a feminine die changes to der.','Ich fahre mit ___ Bahn.','der|die|dem','e07'],
      ['Thank the children','die Kinder · the children','l02 e08 e09','Use den for several and listen for an extra n on Kinder.','Ich danke den ___.','Kindern|Kinder|Kinders','e08'],
      ['Taxi queue','das Taxi · the taxi','a02 e10','A plural ending in s already has its ending. Skip the extra n.','Zwischen den ___ liegt der Schal.','Taxis|Taxisn|Taxi','e10'],
      ['Travel together','mein Vater · my father','l03 e11 e12','After mit, mein takes the same ending as einem here.','Ich spreche mit ___ Vater.','meinem|meinen|meiner','e11'],
      ['A shorter ticket','der Bahnhof · the station','h02 e14 a03 e16','Join zu and dem into one little word.','Zu dem Bahnhof → ___ Bahnhof.','zum|zur|beim','e14']
    ],
    closing:'e21 e22 e23 e24', review:'e03 e04 e07 e08 e10 e11 e14 e16 e12 e05',
    rules:{u1:'e04',u5:'e11',u3:'e08',u4:'e06',u6:'e07',u7:'e11',u8:'e13',u2:'e14',u9:'e17',t1:'e04'},
    speaking:'Tell Liv how you travel and who travels with you.'
  },
  15: {
    world:'camp-laundry', topic:'Whose clothes?',
    goal:'Help the campers sort the washing. First spot the owner, then look at the thing.',
    example:'Mein Schuh. Meine Socke.',
    opening:'e01 mx01 mi01 e02',
    clips:[
      ['Mine or yours?','die Socke · the sock','e03 e04','Keep the e from die when you say it is yours.','My sock. Das ist ___ Socke.','meine|mein|meinen','e03'],
      ['A pair of shoes','die Schuhe · the shoes','mx02 mi02 e05 e06 mi03','With more than one shoe, listen for the same e as in meine Socke.','Where are your shoes? Wo sind ___ Schuhe?','deine|dein|deinem','e06'],
      ['His or hers?','die Jacke · the jacket','l01 e07 mx03 e08 e09','Start with sein for Max. Then add the ending that goes with Jacke.','His jacket. Das ist ___ Jacke.','seine|ihre|sein','e07'],
      ['Our tools','der Hammer · the hammer','mx04 e10 mi04 e11','For the thing you’re looking for, copy den Hammer’s ending.','Our hammer. Wir suchen ___ Hammer.','unseren|unser|unserem','e11'],
      ['Two campers','die Tasche · the bag','l02 e12 e13','Speaking to two children? Euer loses an e before the new ending.','Kids, where’s your bag? Wo ist ___ Tasche?','eure|euer|euren','e12'],
      ['A polite question','der Rucksack · the backpack','mi05 e15','Speak directly to Herr Berger. Polite your gets a capital letter.','Ist das ___ Rucksack, Herr Berger?','Ihr|ihr|sein','e15'],
      ['Carry it along','mit meiner Tasche · with my bag','mx05 e16 e21','After mit, listen to the ending of the feminine bag.','I’m coming with my bag. Ich komme mit ___ Tasche.','meiner|meine|meinen','e16']
    ],
    closing:'e22 e23 e24 e25', review:'e03 e04 e07 e08 e11 e12 e15 e16 e09 e21',
    rules:{u3:'e03',u4:'e04',u5:'e10',u1:'e09',u6:'e15',u8:'e17',u2:'e13',u7:'e14',t1:'e04',t2:'e12'},
    speaking:'Point to something of yours, then ask two friends about theirs.'
  },
  16: {
    world:'rain-buses', topic:'Which bus? This one!',
    goal:'Find the bus to the zoo in the rain. Match the end of the question to the answer.',
    example:'Welcher Bus? Dieser hier!',
    opening:'e01 l01 e02 o01 l02 e03 o02 l03 e04',
    clips:[
      ['Which one?','der Bus · the bus','e05 e06','Look for the ending of der when the bus is driving.','Which bus goes to the zoo? ___ Bus fährt zum Zoo?','Welcher|Welchen|Welches','e05'],
      ['Point it out','dieser hier · this one here','e07 o03 l04 e08','Copy the ending of welcher to point at the bus.','Welcher Bus? ___ hier!','Dieser|Dieses|Diesem','e07'],
      ['Check the ticket','das Ticket · the ticket','o04 e09 l05 e10','Das gives both words an s at the end.','Which ticket is valid today? ___ Ticket gilt heute?','Welches|Welcher|Welchen','e09'],
      ['One or many?','die Karte · the card','l06 e11 o05 e12','Die works for one Karte and for several Karten. Copy the e.','Which cards do you need? ___ Karten brauchst du?','Welche|Welches|Welcher','e11'],
      ['Choose a bus','nehmen · to take','o06 e13 l07 e14 e15','You are taking the bus. Think den Bus and listen for n.','Which bus shall we take? ___ Bus nehmen wir?','Welchen|Welcher|Welchem','e13'],
      ['Go by bus','mit dem Bus · by bus','o07 e16 o08 l08 e17','After mit, copy the m of dem.','Which bus are we travelling on? Mit ___ Bus fahren wir?','welchem|welchen|welcher','e16'],
      ['All aboard','die Kinder · the children','l09 e18 e19 e20','After mit, think den Kindern for a group.','With these children. Mit ___ Kindern.','diesen|diesem|dieser','e18']
    ],
    closing:'e21 e24 e25', review:'e05 e06 e09 e11 e13 e14 e16 e18',
    rules:{u5:'e06',u3:'e07',u6:'e09',u7:'e13',u4:'e15',u8:'e16',u9:'e14',u1:'e11',u10:'e18',u2:'e12',u11:'e09',t1:'e15'},
    speaking:'Point at a ticket or bus. Ask which one and answer yourself.'
  },
  17: {
    world:'choir', topic:'Find the soloist',
    goal:'Help Anton get to the concert. Listen to how a call and an offer of help sound different.',
    example:'Ich rufe ihn an. Ich helfe ihm.',
    opening:'e01 a01 l01 a02 e02 h01 l02 e03 e04 a03 h02 e05',
    clips:[
      ['Call or help?','helfen · to help','e06 e07 e08','Helfen asks Wem? Match the m sound in the answer for Anton.','I help him. Ich helfe ___.','ihm|ihn|er','e07'],
      ['Wave to Lena','winken · to wave','h03 e09','You see sie, but wave to ihr.','I wave to Lena. Ich winke ___.','ihr|sie|es','e09'],
      ['Pass the mic','das Mikrofon · the microphone','h04 e10 e11','Match a thing to its article. Das points to es here.','I need the microphone. Ich brauche ___.','es|ihn|ihr','e10'],
      ['Sound check','hören · to hear','l03 e12 l04 a04 e13','Hören asks Wen? Pair mich with dich, and mir with dir.','Can you hear me? Hörst du ___?','mich|mir|ich','e12'],
      ['The whole choir','euch · you, as a group','a05 e14','Talking to several friends, keep the same word for see and help.','I see you all! Ich sehe ___!','euch|ihr|wir','e14'],
      ['Together or alone?','ohne · without','h05 e15 e16 a06 h06','Mit goes with dir. Ohne switches to the other form.','Without you. Ohne ___.','dich|dir|du','e15'],
      ['Greet the teacher','Wie geht es Ihnen? · How are you? (polite)','a07 e17 e18 l05 e19','Use the polite form with a capital letter when asking Frau Huber.','Wie geht es ___, Frau Huber?','Ihnen|ihnen|Sie','e17']
    ],
    closing:'e21 e22 e23 e24', review:'e06 e07 e10 e12 e14 e15 e17 e19',
    rules:{u5:'e08',u2:'e06',u6:'e16',u7:'e17',u3:'e12',u8:'e15',u1:'e07',u9:'e14',u4:'e08',t1:'e13',t2:'e22'},
    speaking:'Ask a friend how they are. Then ask an adult politely.'
  },
  18: {
    world:'puppets', topic:'Two verbs on stage',
    goal:'Help the puppet show start. Listen for a small helping verb near the front and the action at the end.',
    example:'Ich kann die Königin spielen.',
    opening:'e01 mi01 mx01 e02 mx02 mi02 e03',
    clips:[
      ['Hold the moon','der Mond · the moon','e04 e05','Muss opens the bracket. Keep the action in its full form at the end.','I must hold the moon. Ich muss den Mond ___.','halten|halte|hält','e05'],
      ['Change the start','heute Abend · this evening','e06','The time takes the first spot. Keep muss in the second spot.','Heute Abend ___ ich den Mond halten.','muss|müssen|musst','e06'],
      ['Can you roar?','brüllen · to roar','mi03 mx03 e07','Ich and er share kann. Listen for the extra ending with du.','Can you roar? ___ du brüllen?','Kannst|Kann|Können','e07'],
      ['House rules','lachen · to laugh','mi04 e08 mi05 e09','For a rule about everyone, man goes with the same form as er.','Laughing is allowed. Hier ___ man lachen.','darf|dürfen|darfst','e08'],
      ['Your part','der Drache · the dragon','mx04 e10 o01 mi06 e11','The director wants you to play the dragon. Match sollen to du.','Du ___ den Drachen spielen.','sollst|soll|sollen','e10'],
      ['Opa’s wish','tanzen · to dance','o02 e12 e13','Opa says what he wants. Listen for the vowel change in wollen.','I want to dance. Ich ___ tanzen.','will|wollen|willst','e12'],
      ['Call Lena','anrufen · to call','mi07 e14 o03 e15 mx05 e16','After müssen the whole action stays together at the end.','Wir müssen Lena ___.','anrufen|rufen|rufe','e14']
    ],
    closing:'e19 e20 e21 e22', review:'e04 e05 e08 e10 e12 e14 e15 e16',
    rules:{u3:'e11',u5:'e10',u1:'e07',u2:'e05',u6:'e06',u4:'e09',t1:'e07'},
    speaking:'Say what role you can play. Then ask a friend what they can do.'
  },
  19: {
    world:'concert-cafe', topic:'A seat at the concert',
    goal:'Help Opa ask for a seat, listen to Lena play and order a drink politely.',
    example:'Kann ich hier sitzen? Ich möchte einen Tee.',
    opening:'e01 o01 l01 e02 o02 l02 e03 o03 l03 e04',
    clips:[
      ['A free seat','sitzen · to sit','e05','Listen for the little verb Opa puts first to ask if he can sit.','Can I sit here? ___ ich hier sitzen?','Kann|Können|Kannst','e05'],
      ['A musical skill','Klavier spielen · to play the piano','e06 o04 l04 e07','For a skill, use können. With ich, listen for a short a.','I can play piano. Ich ___ Klavier spielen.','kann|will|möchte','e06'],
      ['Time to play','um acht · at eight','l05 e08 e09 o05 e10','The time is already first. Put the helping verb next.','Today I can only play at eight. Heute ___ ich erst um acht spielen.','kann|kannst|können','e08'],
      ['Front seats','vorne · at the front','o06 e11 l06 o07 e12','It’s a plan for the group. Use the wir form of wollen.','We want to sit up front. Wir ___ vorne sitzen.','wollen|will|wollt','e11'],
      ['Pay politely','zahlen · to pay','o08 e13 o09 o10 e14','Soften a request with the words for I would like.','I’d like to pay. Ich ___ bitte zahlen.','möchte|möchten|möchtest','e13'],
      ['Offer a drink','der Tee · the tea','l07 e15 e16','Speaking to one friend? Listen for the st in the first word.','Would you like tea? ___ du einen Tee?','Möchtest|Möchte|Möchtet','e15'],
      ['Photo finish','ein Foto machen · to take a photo','o11 e17 l08 e18 e19','Keep the action in its long form at the end after will.','Ich will ein Foto ___.','machen|mache|macht','e17']
    ],
    closing:'e21 e22 e23 e24', review:'e05 e06 e08 e11 e13 e15 e17 e18',
    rules:{u5:'e05',u1:'e12',u3:'e17',u2:'e11',u6:'e14',u7:'e08',u4:'e13'},
    speaking:'Tell Liv one thing you can do. Order a drink politely.'
  },
  20: {
    world:'museum', topic:'A museum sleepover',
    goal:'Pack for a night in the museum. Which things are optional and which are against the rules?',
    example:'Du musst nicht. Du darfst nicht.',
    opening:'e01 mi01 mi02 mx01 e02',
    clips:[
      ['Optional pillow','das Kissen · the pillow','e03 b01 e04','No need means you can still bring it if you want to.','You don’t have to bring a pillow. Du ___ kein Kissen mitbringen.','musst|darfst|willst','e04'],
      ['No tents','das Zelt · the tent','e05 e06','Listen for dürfen with a negative word when something is forbidden.','No tents allowed! Du ___ hier kein Zelt aufbauen.','darfst|musst|möchtest','e06'],
      ['Ask permission','die Taschenlampe · the torch','mx02 b02 e07 e08','Use the permission verb at the start when asking the guard.','May I use the torch? ___ ich die Taschenlampe benutzen?','Darf|Dürfen|Darfst','e07'],
      ['Quiet reading','lesen · to read','b03 mi03 b04 e09','The guard talks to several children. Pair ihr with the t ending.','You may all read. Ihr ___ lesen.','dürft|darf|dürfen','e09'],
      ['Pass it on','leise sein · to be quiet','mx03 e10 b05 mx04 e11','Use sollen to pass on what Herr Berger says to do.','We’re supposed to be quiet. Wir ___ leise sein.','sollen|soll|sollst','e10'],
      ['Make a plan','schlafen · to sleep','mi04 e12','Start a suggestion for the group with the wir form of sollen.','Shall we sleep here? ___ wir hier schlafen?','Sollen|Soll|Sollt','e12'],
      ['Offer a hand','helfen · to help','mx05 e13 e15 b06 e16','For Shall I …? use the short form for ich.','Shall I help you? ___ ich dir helfen?','Soll|Sollst|Sollen','e13']
    ],
    closing:'e18 e20 e21', review:'e04 e05 e07 e09 e10 e12 e13 e16',
    rules:{u5:'e05',u1:'e06',u3:'e10',u6:'e07',u2:'e15',u4:'e09',u7:'e12',u8:'e13',u9:'e14'},
    speaking:'Pass on a museum rule, then offer someone help.'
  },
  21: {
    world:'radio', topic:'Wake up the village',
    goal:'Help Lena make a phone call. Watch a little piece of the verb move to the end and back.',
    example:'Ich rufe Opa an. Ich muss Opa anrufen.',
    opening:'e01 l01 l02 e02',
    clips:[
      ['Phone or shout?','anrufen · to phone','e03','Keep the little an at the end to make a phone call.','I phone Grandpa. Ich rufe Opa ___.','an|auf|ab','e03'],
      ['Seven o’clock','aufstehen · to get up','o01 e04 e05','Put the time first. Stehe comes next and the prefix waits at the end.','Um sieben stehe ich ___.','auf|an|ein','e05'],
      ['Ask Opa','morgen · tomorrow','l03 o02 e06','In a yes or no question, move the verb to the front and leave auf at the end.','___ du morgen um sieben auf?','Stehst|Aufstehst|Stehen','e06'],
      ['Buy some bread','einkaufen · to shop','l04 l05 e07 e08','After muss, keep both parts together at the end.','I have to shop today. Ich muss heute ___.','einkaufen|kaufe|kaufen','e07'],
      ['Pick me up','abholen · to pick up','o03 e09 l06 e10','Without kann, hole and its little partner separate again.','I’ll pick you up. Ich hole dich ___.','ab|an|ein','e10'],
      ['A reason','weil · because','l07 e11','After weil, keep the prefix attached to the changed verb at the end.','Ich warte hier, weil ich dich um acht ___.','abhole|abholen|abholst','e11'],
      ['Stay together','bezahlen · to pay','o04 e12 e13 o05 e14 l08','Be stays attached even without a helping verb.','I’m paying now. Ich ___ jetzt.','bezahle|bezahlen|bezahlt','e12']
    ],
    closing:'e16 e18 o06 e19', review:'e03 e04 e05 e07 e09 e11 e12 e14',
    rules:{u3:'e13',u2:'e04',u1:'e05',u4:'e07',u5:'e09',u6:'e10',u7:'e11',t1:'e18',t2:'e14'},
    speaking:'Say when you get up. Then say when you have to get up.'
  },
  22: {
    world:'cinema', topic:'Is the cinema open?',
    goal:'Check the light, the door and the missing tickets. Listen for a tiny word at the end.',
    example:'Das Licht ist aus. Die Tür ist auf.',
    opening:'e01 l01 a01 e02',
    clips:[
      ['Power switch','das Licht · the light','e03','For electrical things, listen for the pair an and aus.','The light is on. Das Licht ist ___.','an|auf|zu','e03'],
      ['Open the door','die Tür · the door','l02 a02 l03 e04 e05','Use machen for a change. The little word at the end tells us the result.','I close the door. Ich mache die Tür ___.','zu|aus|an','e05'],
      ['Lost tickets','die Karten · the tickets','l04 e06','Da means here. Choose its opposite when the tickets are gone.','The tickets are gone! Die Karten sind ___!','weg|da|auf','e06'],
      ['In my pocket','dabei · with me','a03 e07 e08','Hast starts the question. Save the word for having them with you until the end.','Hast du die Karten ___?','dabei|los|auf','e08'],
      ['Wear or carry?','der Mantel · the coat','a05 a06 e11','Wearing a coat is different from carrying it. Listen for the ending of anhaben.','I’m wearing a coat. Ich habe den Mantel ___.','an|dabei|aus','e11'],
      ['A busy crowd','viel los · a lot going on','l06 e12','Ask what’s going on with the same word that follows viel.','What’s going on? Was ist ___?','los|weg|dabei','e12'],
      ['Stay or go?','dafür · in favour','l07 a07 e13 a08 e14','Choose the word for being against a plan. It contains gegen.','I’m against it. Ich bin ___.','dagegen|dafür|dabei','e13']
    ],
    closing:'e18 e19 e20 l08 e21', review:'e03 e03 e06 e08 e11 e05 e13 e12',
    rules:{u2:'e03',u5:'e16',u6:'e06',u7:'e13',u8:'e12',u9:'e11',u1:'e07',u3:'e14',u4:'e19',u11:'e08',u10:'e05',t1:'e20'},
    speaking:'Describe a light and a door, then say the opposite for each.'
  },
  23: {
    world:'kite', topic:'Rescue the kite',
    goal:'Help the children catch the kite. Check who is listening before you give an instruction.',
    example:'Warte! Wartet! Warten Sie!',
    opening:'e01 l01 l02 e02 e03',
    clips:[
      ['One friend','warten · to wait','e04 l03 e06','Talk to Max alone. Drop du and give warten a soft e at the end.','___ bitte, Max!','Warte|Wartet|Warten','e04'],
      ['Everyone wait','die Kinder · the children','e07 e08','Think ihr wartet and leave off ihr for a group.','___ bitte, Kinder!','Wartet|Warte|Warten','e07'],
      ['Ask politely','näher · closer','l04 e09 l05 e10','Talking to an adult politely? Use the long verb and keep Sie.','___ Sie bitte, Herr Berger!','Warten|Warte|Wartet','e09'],
      ['Catch the string','die Schnur · the string','mx01 e11 e12','Think du nimmst. Keep the changed vowel for one friend.','Take the string, Max! ___ die Schnur!','Nimm|Nehmt|Nehmen','e11'],
      ['Run to the tree','der Baum · the tree','l06 e13 e14','The dots in du läufst disappear in this command.','Run to the tree, Max! ___ zum Baum!','Lauf|Läuf|Lauft','e13'],
      ['Stay safe','vorsichtig · careful','b01 e15 e16','Sei is for one friend. Use the group form of sein for the children.','___ vorsichtig, Kinder!','Seid|Sei|Seien','e15'],
      ['Heads up!','aufpassen · to pay attention','mx02 e17 e18 b02 e19','The little auf waits at the end of the command.','Pay attention, Mia! Pass mal ___!','auf|an|aus','e17']
    ],
    closing:'e22 e23 e24 e25', review:'e04 e07 e09 e11 e13 e15 e17 e19 e08 e18',
    rules:{u1:'e21',u3:'e18',u2:'e10',u5:'e19',u6:'e21',u4:'e17',u7:'e13',u8:'e10',u9:'e09',u10:'e06'},
    speaking:'Give the same instruction to one friend, to a group and to an adult.'
  },
  24: {
    world:'bakery', topic:'When does the bakery open?',
    goal:'Read the sign with Opa. Listen for a month, a day and a time on the clock.',
    example:'Im Juni. Am Freitag. Um zwölf Uhr.',
    opening:'e01 h01 l01 e02 e03',
    clips:[
      ['Pick a month','der Juni · June','e04 e05','Listen for the same little word before a month and a season.','We open in June. Wir öffnen ___ Juni.','im|am|um','e04'],
      ['Circle a day','der Freitag · Friday','e06 e07','When you name a day of the week, use the short form of an dem.','We’re coming on Friday. Wir kommen ___ Freitag.','am|im|um','e06'],
      ['Set the clock','Mitternacht · midnight','o01 e08 e09','Use the clock word even for exactly midnight.','At midnight? ___ Mitternacht?','Um|Am|Im','e08'],
      ['Start to finish','backen · to bake','h02 e10 e11','Von marks the start. Find the word that marks the finish.','From ten to twelve. Von zehn ___ zwölf.','bis|vor|seit','e11'],
      ['Still waiting','eine Stunde · one hour','o02 e13 e14','Vor points to a finished moment. Opa is still waiting now.','I’ve been waiting for an hour. Ich warte ___ einer Stunde.','seit|vor|um','e14'],
      ['From tomorrow','ab morgen · from tomorrow','l02 e15 e16','Use the little word for a new starting point in the future.','Starting tomorrow. ___ morgen öffnen wir früher.','Ab|Seit|Vor','e15'],
      ['Before breakfast','das Frühstück · breakfast','h03 e17 o03 e19','After vor, das Frühstück takes the dative ending with m.','We bake before breakfast. Wir backen vor ___ Frühstück.','dem|das|den','e17']
    ],
    closing:'e21 e22 h04 o04 e23 e24', review:'e04 e06 e08 e11 e13 e15 e17 e19 e14 e20',
    rules:{u1:'e20',u2:'e07',u4:'e09',u3:'e12',u5:'e11',u6:'e17',u7:'e15',u8:'e14'},
    speaking:'Say when you get up on a school day. Add a time for the weekend.'
  },
  25: {
    world:'post', topic:'The travelling postcard',
    goal:'Trace Lena’s trip. Is she at her aunt’s house, going there or coming back?',
    example:'Bei meiner Tante. Zu meiner Tante. Von meiner Tante.',
    opening:'e01 l01 l02 l03 o01 e02',
    clips:[
      ['At the house','die Tante · the aunt','e03','For where you are staying with someone, answer Wo? with bei.','I’m at my aunt’s. Ich bin ___ meiner Tante.','bei|zu|von','e03'],
      ['On the move','wohin · where to','e04','Use zu for going to a person and von for coming from them.','I’m going to my aunt’s. Ich fahre ___ meiner Tante.','zu|von|bei','e04'],
      ['Make it shorter','der Arzt · the doctor','o02 e05 e06','Join von and dem to say where you have come from.','From the doctor. Von dem Arzt → ___ Arzt.','vom|beim|zum','e05'],
      ['City stamps','Wien · Vienna','l04 o03 e07 e08','Use nach to head to a city. Switch to aus to say where a card came from.','The card comes from Vienna. Die Karte kommt ___ Wien.','aus|nach|zu','e07'],
      ['After the meal','nach dem Essen · after the meal','l05 e09 e10','The same word can point to a city or mean after in time.','After the meal. ___ dem Essen.','Nach|Seit|Mit','e09'],
      ['Choose a ride','mit dem Bus · by bus','l06 e11 e12','For transport with mit, der Bus changes to a label ending in m.','Ich fahre mit ___ Bus.','dem|den|der','e11'],
      ['Still no answer','Montag · Monday','o04 e13 e14 e16','The wait started on Monday and is still going on.','I’ve been waiting since Monday. Ich warte ___ Montag.','seit|nach|zu','e13']
    ],
    closing:'e17 e18 l07 e19', review:'e03 e04 e05 e07 e07 e11 e13 e14 e06 e18',
    rules:{u1:'e16',u5:'e11',u4:'e05',u2:'e12',u6:'e07',u3:'e10',u7:'e08',t1:'e04'},
    speaking:'Tell Liv where you are, where you are going and how you will travel.'
  },
  26: {
    world:'race', topic:'A dog on a mission',
    goal:'Follow the dog around the lake and through the tunnel. Watch for the little word before each place.',
    example:'Für den Hund. Um den See. Durch den Tunnel.',
    opening:'e01 l01 mx01 e02',
    clips:[
      ['A drink for the dog','der Hund · the dog','e03 mx02 e04','After für, a masculine der turns into den.','Water for the dog. Wasser für ___ Hund.','den|dem|der','e04'],
      ['Around the lake','der See · the lake','e05 l02 e06','Picture a loop around the water. Which word draws a circle?','He runs around the lake. Er läuft ___ den See.','um|durch|gegen','e05'],
      ['Through the tunnel','der Tunnel · the tunnel','l03 e07','In at one end, out at the other. Trace the path through it.','He runs through the tunnel. Er läuft ___ den Tunnel.','durch|um|gegen','e07'],
      ['Missing glasses','ohne · without','a01 e08 mx03 e09','Mit takes meinem. For ohne, listen for the n ending instead.','Without my dog. Ohne ___ Hund.','meinen|meinem|mein','e09'],
      ['A sudden stop','der Zaun · the fence','l04 e10','When a ball hits something, use the word for against.','The ball hits the fence. Der Ball fliegt ___ den Zaun.','gegen|um|für','e10'],
      ['For me?','für mich · for me','a02 e11 e12','Für needs the same form of me as sehen.','Is that for me? Ist das für ___?','mich|mir|ich','e11'],
      ['Start the race','acht Uhr · eight o’clock','l05 e14 a03 e15','Gegen gives a rough time. Find the word for an exact start.','At exactly eight. Wir starten ___ acht Uhr.','um|gegen|durch','e15']
    ],
    closing:'e18 e19 e20 e21', review:'e03 e05 e07 e08 e10 e11 e09 e14 e15 e16',
    rules:{u1:'e17',u5:'e15',u3:'e04',u4:'e07',u6:'e12',u2:'e16'},
    speaking:'Describe a route and name the friend you are bringing a drink for.'
  },
  27: {
    world:'attic', topic:'Where is the cat?',
    goal:'Help Frau Adler take a photo. Look carefully to see whether the cat is touching the chair.',
    example:'Auf dem Stuhl. Unter dem Stuhl.',
    opening:'e01 d01 a01 e02',
    clips:[
      ['Above or on?','der Stuhl · the chair','e03 e04','On touches the seat. For above, leave a gap.','Above the chair, without touching it. ___ dem Stuhl.','Über|Auf|Unter','e04'],
      ['Under the bed','das Bett · the bed','e05 e06','Ask Wo? for a resting place. Das changes to a little word ending in m.','The cat is under the bed. Unter ___ Bett.','dem|das|den','e06'],
      ['Inside the box','die Kiste · the box','d02 e07','After in, the resting place die Kiste takes der.','Sie sitzt in ___ Kiste.','der|die|dem','e07'],
      ['On the wall','die Wand · the wall','a02 e08 d03 a03 e09','For a picture hanging against a wall, use an.','The picture hangs on the wall. Das Bild hängt ___ der Wand.','an|in|unter','e08'],
      ['Beside me','neben · beside','d04 e10','For a place next to me, answer Wo? with the dative form of ich.','The cat sits beside me. Die Katze sitzt neben ___.','mir|mich|ich','e10'],
      ['Between books','die Bücher · the books','a04 e11 e12','For several books, listen for an n on the noun after den.','Between the books. Zwischen den ___.','Büchern|Bücher|Buch','e11'],
      ['Safe on the sofa','das Sofa · the sofa','d05 e13 a05 e14','She is resting now. Use the location form, just like auf dem Stuhl.','She’s lying on the sofa. Sie liegt auf ___ Sofa.','dem|das|den','e14']
    ],
    closing:'e18 e21 e22', review:'e03 e04 e06 e07 e08 e08 e10 e11 e13 e14',
    rules:{u1:'e17',u5:'e09',u2:'e20',u4:'e10',u3:'e08'},
    speaking:'Look around the room. Say where one thing is and what is next to it.'
  },
  28: {
    world:'pool', topic:'Back at the pool',
    goal:'Compare Mia today with Opa as a child. Listen for his age and what he had in his locker.',
    example:'Heute bin ich zehn. Damals war ich zehn.',
    opening:'e01 mi01 o01 mi02 o02 e02',
    clips:[
      ['Then and now','damals · back then','mi03 o03 e03','To move ich bin into the past, change the verb to war.','Back then I was ten. Damals ___ ich zehn.','war|bin|warst','e03'],
      ['Ask a friend','gestern · yesterday','e04 mi04 o04 e05','For du in the past, add st to war.','Where were you yesterday? Wo ___ du gestern?','warst|war|wart','e04'],
      ['The locker key','der Schlüssel · the key','mi05 o05 e06 e07','For something you had, change habe into its past form.','I used to have the key. Früher ___ ich den Schlüssel.','hatte|war|hattest','e07'],
      ['Before lunch','Hunger haben · to be hungry','e08 mi06','You have hunger in German. Keep that idea in the past.','I was hungry. Ich ___ Hunger.','hatte|war|habe','e08'],
      ['Old friends','die Freunde · the friends','h01 mi07 h02 e09','Ask several friends. Listen for the short t ending with ihr.','Were you all friends? ___ ihr Freunde?','Wart|Waren|Warst','e09'],
      ['Ask an adult','der Unterricht · the lesson','e10 e11 h03','For polite Sie, use the longer form with en.','Did you have lessons? ___ Sie Unterricht?','Hatten|Hattet|Hattest','e10'],
      ['How did it feel?','Angst haben · to be afraid','e14 mi09 e15 e16 e17','Use war with a description like nervous. Angst is something you had.','I was afraid. Ich ___ Angst.','hatte|war|waren','e15']
    ],
    closing:'e18 mi10 o06 e20', review:'e03 e08 e04 e09 e09 e09 e10 e15 e05 e15',
    rules:{u2:'e04',u5:'e15',u6:'e11',u1:'e11',u7:'e07',u3:'e14',u8:'e09',u4:'e13',t1:'e03'},
    speaking:'Compare today and yesterday. Say where you were and what you had.'
  },
  29: {
    world:'library', topic:'Yesterday’s pizza',
    goal:'Help Max remember yesterday. Find the two pieces that tell us what happened.',
    example:'Gestern habe ich Pizza gegessen.',
    opening:'e01 l01 mx01 l02 mx02 e02',
    clips:[
      ['Yesterday or now?','gestern · yesterday','mx03 l03 mx04 e03 e04','For yesterday, listen for habe and the eating word at the end.','I ate pizza. Ich habe Pizza ___.','gegessen|esse|essen','e03'],
      ['The helper','der Teig · the dough','e05 l04 mx05 e06','Match haben to the person. Frau Huber works like sie, one person.','Frau Huber ___ den Teig gemacht.','hat|habe|haben','e06'],
      ['Frame the action','zusammen · together','h01 e07 e08','With Gestern first, put the helper second. Gemacht stays last.','Gestern ___ wir zusammen Pizza gemacht.','haben|habt|hat','e08'],
      ['Read the recipe','das Rezept · the recipe','l05 h02 l06 e09 mx06 e11','To ask the whole group, bring the ihr form of haben to the front.','Did you all read the recipe? ___ ihr das Rezept gelesen?','Habt|Hast|Hat','e09'],
      ['Build a word','kaufen · to buy','e12','For kaufen, put ge in front of kauf and t at the end.','We bought flour. Wir haben Mehl ___.','gekauft|kaufen|gekaufen','e12'],
      ['A different ending','telefonieren · to talk on the phone','e13 e14','Verbs ending in ieren skip the ge at the front.','I talked on the phone. Ich habe ___.','telefoniert|getelefoniert|telefonieren','e14'],
      ['The dog leaves','nach Hause · homewards','mx07 e15 e16','Going home changes location. Use a form of sein here.','I went home. Ich ___ nach Hause gegangen.','bin|habe|hat','e15']
    ],
    closing:'e17 h03 mx08 e19', review:'e06 e06 e12 e14 e07 e09 e15 e09 e13 e13',
    rules:{u2:'e06',u4:'e07',u1:'e12',u5:'e03',u6:'e11',u3:'e13',u7:'e14',t1:'e10',t2:'e09',t3:'e17'},
    speaking:'Ask what a friend bought yesterday. Answer using both pieces of the past tense.'
  },
  30: {
    world:'fair', topic:'One last photo',
    goal:'Help everyone fit in the photo. Join two thoughts and watch where the verb stays.',
    example:'Opa drückt den Knopf und Mia winkt.',
    opening:'e01 mi01 o01 l01 mi02 o02 e02',
    clips:[
      ['Two things happen','der Knopf · the button','e03 mi03 e04','Use the joining word that adds another action.','Opa presses the button and Mia waves. Opa drückt den Knopf ___ Mia winkt.','und|aber|oder','e04'],
      ['A surprise','der Hut · the hat','o03 e05','Listen for the word that shows a contrast.','I’m tall, but you only see my hat. Ich bin groß, ___ man sieht nur meinen Hut.','aber|denn|oder','e05'],
      ['The extra spot','heute · today','e06','Aber sits outside the count. Heute takes spot one, then the verb comes next.','But today I stand in front. Aber heute ___ ich vorne.','stehe|stehen|steht','e06'],
      ['Pick one','stehen · to stand','l02 e07','Use the word for a choice between two poses.','Sit or stand? Sitzen wir ___ stehen wir?','oder|denn|aber','e07'],
      ['Give a reason','klein · small','mi04 e08 e09','The children’s height explains the decision. Use the word for because.','We sit because the children are small. Wir sitzen, ___ die Kinder sind klein.','denn|aber|oder','e08'],
      ['Say it once','der Schal · the scarf','mi05 e12 l04 e13','One verb can cover both things. Keep the same object label as in den Hut.','I take both. Ich nehme den Hut und ___ Schal.','den|der|dem','e12'],
      ['Fix the photo','vor der Kabine · in front of the booth','e16 e17 mi06 e18','When you replace a wrong detail after nicht, use sondern.','Wir sitzen nicht in der Kabine, ___ vor der Kabine!','sondern|denn|oder','e18']
    ],
    closing:'e19 o04 e20', review:'e04 e08 e07 e05 e06 e04 e07 e18 e12 e14',
    rules:{u1:'e15',u2:'e08',u5:'e06',u6:'e12',u7:'e07',u3:'e13',u4:'e18'},
    speaking:'Say two things you do, give a choice and explain one decision.'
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
