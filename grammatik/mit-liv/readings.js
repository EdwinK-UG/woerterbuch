// New A1 miniatures for the guided clips. Each reading follows the clip at
// its one-based position. Listening stories have separate questions and audio.
window.LivStories = {
  1: {
    readings: [
      { title:'Opa und ich', focus:'ich · wir', tip:'Mia speaks for herself, then for both of them.',
        lines:['Hallo! Ich bin Mia.','Ich bin hier. Opa ist auch hier.','Opa und ich, wir machen ein Foto.','Wir lachen!'],
        right:0, check:['Who does wir mean here?', 'Mia and Opa', 'Just Mia', 'Mia and Liv'] },
      { title:'Noch ein Foto', focus:'du · ihr', tip:'Listen for one friend, then two.',
        lines:['Lena, wo bist du?','Ah, da bist du!','Lena und Anton, wo seid ihr?','Da seid ihr ja! Wir machen noch ein Foto.'],
        right:1, check:['Who is Mia calling with ihr?', 'Lena', 'Lena and Anton', 'Opa'] },
      { title:'Guten Tag!', focus:'du · Sie', tip:'Notice how the greeting changes with the person.',
        lines:['Hallo, Lena! Kommst du auch?','Ah, Herr Berger! Guten Tag!','Kommen Sie auch?','Schön! Wir machen ein Foto.'],
        right:2, check:['Who hears the polite Sie?', 'Lena', 'Mia', 'Herr Berger'] },
      { title:'Alle sind da', focus:'er · sie · sie', tip:'Kommt tells you one person is coming. Kommen can tell you there are several.',
        lines:['Wo ist Opa? Da kommt er!','Und Lena? Da kommt sie!','Wo sind Mia und Anton?','Da kommen sie. Alle sind da!'],
        right:0, check:['Who arrives in the last line?', 'Mia and Anton', 'Opa', 'Lena'] },
      { title:'Das Foto', focus:'der · die · das', tip:'Match each object with its pronoun.',
        lines:['Der Stuhl ist hier. Er ist alt.','Die Kamera ist da. Sie ist klein.','Und das Foto?','Es ist schön. Wir lachen alle!'],
        right:1, check:['What does es replace?', 'die Kamera', 'das Foto', 'der Stuhl'] },
      { title:'Zwei Namen', focus:'heißt · heißen', tip:'Pay attention to the word used to ask an adult’s name.',
        lines:['Wie heißt du? Ich heiße Mia.','Und wie heißen Sie?','Ich heiße Paul Berger.','Guten Tag, Herr Berger! Ich bin Mia.'],
        right:2, check:['How does Mia ask Herr Berger?', 'Wie heißt er?', 'Wie heißt du?', 'Wie heißen Sie?'] },
      { title:'Wer ist das?', focus:'es · sie', tip:'Follow the same person as the speaker switches from das Mädchen to Mia.',
        lines:['Wer ist das Mädchen auf dem Foto?','Es ist noch klein. Es lacht.','Das ist Mia!','Sie ist hier. Sie lacht auch heute viel.'],
        right:0, check:['Who is es in the second line?', 'das Mädchen', 'Opa', 'das Foto'] }
    ],
    listening: [
      { title:'Eine Nachricht', tip:'Listen for the speaker and one other person.', art:1,
        lines:['Hallo, Lena! Ich bin Mia.','Opa ist hier. Er macht ein Foto.','Ich lache. Opa lacht auch.','Wir lachen zusammen!'],
        questions:[
          ['Wer macht ein Foto?', 'Opa macht ein Foto.', 'Mia macht ein Foto.', 'Lena macht ein Foto.'],
          ['Wer lacht zusammen?', 'Mia und Opa lachen zusammen.', 'Lena und Opa lachen zusammen.', 'Mia und Lena lachen zusammen.']
        ] },
      { title:'Auf dem Fest', tip:'Listen for two different ways of saying “you”.', art:3,
        lines:['Guten Tag, Frau Berger! Kommen Sie auch?','Und du, Anton? Kommst du?','Ah, da sind Lena und Mia.','Kommt ihr auch?'],
        questions:[
          ['Wer hört „Kommen Sie auch“?', 'Frau Berger hört das.', 'Mia hört das.', 'Anton hört das.'],
          ['Wer ist „ihr“?', 'Lena und Mia.', 'Lena und Anton.', 'Mia und Frau Berger.']
        ] },
      { title:'Im Garten', tip:'Follow each object. The little words er, sie and es are clues.', art:5,
        lines:['Wo ist der Stuhl? Er ist im Garten.','Und die Kamera? Sie ist hier.','Das Foto ist klein.','Es ist schön. Lena und Opa lachen.'],
        questions:[
          ['Wo ist der Stuhl?', 'Er ist im Garten.', 'Er ist im Auto.', 'Er ist in der Küche.'],
          ['Wie ist das Foto?', 'Es ist klein und schön.', 'Es ist groß und schön.', 'Es ist alt und groß.']
        ] }
    ]
  },
  2: {
    readings: [
      { title:'Tee und Suppe', focus:'ich koche · du kochst', tip:'The ending changes from -e to -st when I turn to you.',
        lines:['Ich bin in der Küche.','Ich koche Suppe. Du kochst Tee.','Ich trinke Tee. Du trinkst auch Tee.','Die Suppe ist für uns!'],
        right:1, check:['Who makes the tea?', 'ich', 'du', 'wir'] },
      { title:'In der Küche', focus:'er kocht · wir kochen · ihr kocht', tip:'Who is in each group? Listen for -t and -en.',
        lines:['Anton kocht heute. Er kocht Suppe.','Lena und ich, wir kochen auch.','Wir kochen Reis.','Und ihr? Ihr macht Musik!'],
        right:2, check:['What do Lena and the speaker cook?', 'Suppe', 'Tee', 'Reis'] },
      { title:'An der Tür', focus:'Du kommst. · Kommst du?', tip:'The verb goes first in a yes/no question. Its ending stays the same.',
        lines:['Lena, du kommst heute.','Kommst du mit Anton?','Ihr macht Musik. Spielt ihr auch hier?','Ja, wir spielen in der Küche!'],
        right:0, check:['Which line asks a yes/no question?', 'Spielt ihr auch hier?', 'Ihr macht Musik.', 'Du kommst heute.'] },
      { title:'Die Tür ist zu', focus:'wartest · arbeitet · öffnet', tip:'Listen for the extra e before the ending.',
        lines:['Die Tür ist zu. Ich warte.','Du wartest auch. Wo ist Anton?','Er arbeitet in der Küche.','Jetzt öffnet er die Tür. Die Suppe ist da!'],
        right:1, check:['Who opens the door?', 'ich', 'Anton', 'du'] },
      { title:'Der erste Tanz', focus:'heißt · tanzt', tip:'After ß or z, du takes just -t.',
        lines:['Ich heiße Lena. Wie heißt du?','Du heißt Mia und du tanzt gern.','Ich tanze auch gern.','Die Musik ist schön. Wir tanzen zusammen!'],
        right:2, check:['Finish „Du ___ gern.“', 'tanze', 'tanzst', 'tanzt'] },
      { title:'Musik für alle', focus:'spiele · spielst · spielt · spielen', tip:'Change the person and keep the verb stem.',
        lines:['Ich spiele Gitarre. Du spielst Klavier.','Anton spielt auch Gitarre.','Wir spielen zusammen.','Lena und Mia tanzen. Dann tanzen wir alle!'],
        right:0, check:['Who plays the piano?', 'du', 'Anton', 'ich'] }
    ],
    listening: [
      { title:'Heute Abend', tip:'Listen for two people and what each one makes.', art:1,
        lines:['Heute Abend kochen wir zusammen.','Anton kocht Reis. Ich koche Suppe.','Lena macht Tee.','Wir trinken Tee und hören Musik.'],
        questions:[
          ['Was kocht Anton?', 'Er kocht Reis.', 'Er kocht Suppe.', 'Er kocht Tee.'],
          ['Was macht Lena?', 'Sie macht Tee.', 'Sie macht Musik.', 'Sie kocht Reis.']
        ] },
      { title:'Besuch', tip:'Listen for someone waiting and someone opening the door.', art:4,
        lines:['Mia und ich warten an der Tür.','Wir warten auf Anton.','Er arbeitet heute.','Lena öffnet die Tür. Jetzt kommt auch Anton.'],
        questions:[
          ['Auf wen warten wir?', 'Wir warten auf Anton.', 'Wir warten auf Lena.', 'Wir warten auf Mia.'],
          ['Wer öffnet die Tür?', 'Lena öffnet die Tür.', 'Mia öffnet die Tür.', 'Anton öffnet die Tür.']
        ] },
      { title:'Das Fest', tip:'Listen for the name of the musician and the people dancing.', art:5,
        lines:['Hallo, ich heiße Mia.','Heute spielen wir Musik. Ich spiele Klavier.','Lena spielt Gitarre.','Anton und Opa tanzen. Tanzt du auch?'],
        questions:[
          ['Was spielt Mia?', 'Sie spielt Klavier.', 'Sie spielt Gitarre.', 'Sie spielt heute nicht.'],
          ['Wer tanzt?', 'Anton und Opa tanzen.', 'Mia und Lena tanzen.', 'Lena und Opa tanzen.']
        ] }
    ]
  }
};
