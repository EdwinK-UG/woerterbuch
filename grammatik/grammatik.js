/* ===== Grammatik =====
   Loaded only when someone opens the grammar tab, so the dictionary stays as fast as before.
   Each chapter is its own small file (k22.js …) that calls GRAM.add({...}).
   Results: every "Prüfen" is one attempt. 70 % or more = passed (PASS below).
   Attempts are kept in this browser and, for signed-in users, saved to Supabase (table grammar_results). */
(function () {
'use strict';
// The profile may have loaded before this lazy script. Later changes use setPass.
let PASS = (window.KONTO?.passMark?.() || 70) / 100;
const $ = id => document.getElementById(id);
const H = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const icn = n => (typeof ic === 'function' ? ic(n) : '');
const icons = () => { if (typeof drawIcons === 'function') drawIcons(); };
const CASE = { n: 'Nominativ', d: 'Dativ', a: 'Akkusativ' };
const CH = {};                          // loaded chapters by number
let cur = null;                         // chapter on screen

/* ---------- chapter list (topics A1–B1, in learning order) ---------- */
const GROUPS = [
  { t: 'Wortschatz A1', ic: 'book-a', h: 20, vocab: true, lv: 'A1', open: true, ch: [
    [201, 'Person', 'Name, Herkunft, Alter', 'A1'], [202, 'Familie und Freunde', 'Eltern, Geschwister, Freunde', 'A1'],
    [203, 'Körper und Gesundheit', 'Kopf, Hand, krank sein', 'A1'], [204, 'Post, Bank und Ämter', 'Brief, Konto, Formular', 'A1'],
    [205, 'Verkehr', 'Bus, Bahn, Fahrrad', 'A1'], [206, 'Reisen', 'Hotel, Koffer, Fahrkarte', 'A1'],
    [207, 'Einkaufen: Lebensmittel', 'Brot, Obst, Supermarkt', 'A1'], [208, 'Restaurant, Imbiss, Einladung', 'bestellen, bezahlen', 'A1'],
    [209, 'Kommunikation und Freizeit', 'Handy, Hobby, Sport', 'A1'], [210, 'Lernen', 'Kurs, Heft, üben', 'A1'],
    [211, 'Arbeit und Beruf', 'Büro, Kollege, arbeiten', 'A1'], [212, 'Wohnen', 'Zimmer, Küche, Miete', 'A1'],
    [213, 'Uhrzeit, Tag und Woche', 'Montag, morgens, um acht', 'A1'], [214, 'Datum, Jahreszeiten, Wetter', 'Mai, Sommer, Regen', 'A1'],
    [215, 'Kleine Wörter', 'hier, dort, mit, ohne', 'A1'], [216, 'Zahlen, Maße, Gewichte', 'eins, Kilo, Meter', 'A1'] ] },
  { t: 'Wortschatz A2', ic: 'book-a', h: 215, vocab: true, lv: 'A2', ch: [
    [221, 'Miteinander sprechen', 'fragen, antworten, sich entschuldigen', 'A2'], [222, 'Familie, Eigenschaften, Personen', 'freundlich, geduldig, ehrlich', 'A2'],
    [223, 'Körper und Gesundheit', 'Rücken, Fieber, Termin', 'A2'], [224, 'Wohnen', 'Miete, Vermieter, umziehen', 'A2'], [225, 'Zu Hause', 'putzen, Möbel, Haushalt', 'A2'],
    [226, 'Auto und Verkehr', 'Stau, tanken, parken', 'A2'], [227, 'Einkaufen: Lebensmittel, Kleidung, Produkte', 'Größe, Angebot, umtauschen', 'A2'],
    [228, 'Wirtschaft und Politik', 'Wahl, Steuer, Preis', 'A2'], [229, 'Beruf und Ausbildung', 'Lehre, Bewerbung, Kollegin', 'A2'],
    [230, 'Dienstleistungen und Behörden', 'Antrag, Ausweis, Formular', 'A2'], [231, 'Freizeit und Unterhaltung', 'Konzert, Verein, Ausflug', 'A2'],
    [232, 'Reisen und Natur', 'Gepäck, Strand, Berge', 'A2'], [233, 'Zeit, Ort, Art und Weise', 'bald, überall, gern', 'A2'] ] },
  { t: 'Wortschatz B1', ic: 'book-a', h: 290, vocab: true, lv: 'B1', ch: [
    [241, 'Menschen', 'Eigenschaften, Beziehungen, Gefühle', 'B1'], [242, 'Wohnen', 'Wohnungsanzeigen, Hausordnung, Nachbarn', 'B1'],
    [243, 'Einkaufen', 'Produkte beschreiben, reklamieren', 'B1'], [244, 'Lernen', 'Schule, Zeugnisse, Sprachkenntnisse', 'B1'],
    [245, 'Freizeit und Kultur', 'Verabredungen, Veranstaltungen, Medien', 'B1'], [246, 'Reisen und Verkehr', 'Unterkünfte, unterwegs', 'B1'],
    [247, 'Gesundheit', 'Alltag, Krankenhaus', 'B1'], [248, 'Umwelt', 'Tiere, Umweltprobleme, Wetter und Klima', 'B1'],
    [249, 'Beruf und Karriere', 'Bewerben, Arbeitsalltag, Rechte', 'B1'], [250, 'Behörden und Institutionen', 'Verwaltung, Bank, Versicherungen', 'B1'] ] },
  { t: 'Wortschatz B2', ic: 'book-a', h: 340, vocab: true, lv: 'B2', ch: [
    [281, 'Sprache und Kommunikation', 'Sprache im Alltag · Nonverbale Kommunikation', 'B2'],
    [282, 'Gefühle und Beziehungen', 'Emotionen · Reaktionen und Beziehungen', 'B2'],
    [283, 'Im In- und Ausland', 'Migration · Kultur und Mentalität', 'B2'],
    [284, 'Dinge, Sachen, Gegenstände', 'Dinge beschreiben · Der Umgang mit den Dingen', 'B2'],
    [285, 'Kunst, Musik und Literatur', 'Kunst und Musik · Literatur', 'B2'],
    [286, 'Geschichte', 'Ereignisse und Epochen · Die Moderne', 'B2'],
    [287, 'Studium und Arbeit', 'Im Studium · Bei der Arbeit', 'B2'],
    [288, 'Gesundheit und Pflege', 'Gesundheitliche Probleme · Untersuchungen und Behandlungen', 'B2'],
    [289, 'Handwerk und Technik', 'Berufe und Tätigkeiten · Technik und Trends', 'B2'],
    [290, 'Umwelt und Zukunft', 'Nachhaltigkeit · Klima und Zukunft', 'B2'],
    [291, 'Wissenschaft', 'Vorträge und Diskussionen · Naturwissenschaften', 'B2'],
    [292, 'Die Gesellschaft', 'Menschenrechte · Gesellschaft beschreiben', 'B2'],
    [293, 'Behörden und Institutionen', 'Amtsdeutsch · Ihr gutes Recht', 'B2'] ] },
  { t: 'Wortschatz C1', ic: 'book-a', h: 10, vocab: true, lv: 'C1', ch: [
    [261, 'Alltag', 'Tätigkeiten, Gegenstände', 'C1'], [262, 'Eigenschaften und Gefühle', 'Charakter, Empfindungen', 'C1'],
    [263, 'Kommunikation und Medien', 'Gespräche, Presse', 'C1'], [264, 'Landwirtschaft und Ernährung', 'Anbau, Nahrung', 'C1'],
    [265, 'Körper und Medizin', 'Organe, Behandlungen', 'C1'], [266, 'Arbeit und Beruf', 'Bewerbung, Arbeitsmarkt', 'C1'],
    [267, 'Geräte und Verfahren', 'Bedienung, Abläufe beschreiben', 'C1'], [268, 'Infrastruktur', 'Versorgung und Energie, Verkehr und Logistik', 'C1'],
    [269, 'Rechtliches', 'Strafrecht, Zivilrecht', 'C1'], [270, 'Politik und Ideologie', 'Demokratie, Gesinnungen', 'C1'],
    [271, 'Geistes- und Sozialwissenschaften', 'Theorien, Gesellschaft', 'C1'], [272, 'Mathematik und Logik', 'Rechnen, Schlussfolgern', 'C1'],
    [273, 'Finanzen und Wirtschaft', 'Geld, Märkte', 'C1'] ] },
  /* A1–B1: generated by tools/grammar-a1b1/catalog.cjs */
  { t: 'A1 · Erste Schritte: Personen, Verben, Fragen', ic: 'zap', h: 216, open: true, ch: [
    [1, 'Personalpronomen: Personen und Dinge', 'Ich koche, du deckst den Tisch.', 'A1'],
    [2, 'Präsens: regelmäßige Verben konjugieren', 'Wir kochen, ihr tanzt.', 'A1'],
    [3, 'sein, haben und andere besondere Verben', 'Ich bin müde und habe Hunger.', 'A1'],
    [10, 'W-Fragen: Fragen mit Fragewort', 'Woher kommst du? Was machst du?', 'A1'] ] },
  { t: 'A1 · Nomen und Artikel', ic: 'box', h: 300, ch: [
    [49, 'Der, die oder das? Regeln für das Genus', 'Die Endung verrät den Artikel', 'A1'],
    [15, 'Bestimmter und unbestimmter Artikel – oder gar keiner', 'Ein Hund? Der Hund!', 'A1'],
    [14, 'Plural der Nomen', 'Ein Apfel, zwei Äpfel …', 'A1'],
    [16, 'Verneinung: nicht und kein', 'Das ist kein Tee!', 'A1'] ] },
  { t: 'A1 · Sätze bauen', ic: 'message-circle-question', h: 262, ch: [
    [11, 'Ja/Nein-Fragen: Verb vorn, Antwort mit ja, nein oder doch', 'Kommst du mit? – Ja, gern!', 'A1'],
    [12, 'Das Verb auf Position 2', 'Heute gehen wir ins Kino.', 'A1'],
    [19, 'Possessivartikel: Wem gehört was?', 'Ist das dein Hund?', 'A1'],
    [47, 'Zusammengesetzte Nomen: Wort + Wort = neues Wort', 'das Haus + die Tür = die Haustür', 'A1'] ] },
  { t: 'A1 · Wer, wen, wem? Akkusativ und Dativ', ic: 'users', h: 280, ch: [
    [17, 'Der Akkusativ: das direkte Objekt', 'Die Katze sieht den Vogel.', 'A1'],
    [4, 'Präsens: Verben mit Vokalwechsel', 'Ich helfe gern – und du hilfst auch?', 'A1'],
    [18, 'Der Dativ: Artikel und Nomen', 'mit dem Bus, mit der Bahn', 'A1'],
    [20, 'Fragen und zeigen: welcher und dieser', 'Welche Jacke? – Diese!', 'A1'],
    [21, 'Personalpronomen im Akkusativ und Dativ', 'Ich rufe dich an – du hilfst mir.', 'A1'] ] },
  { t: 'A1 · Pläne machen: Zeit, Modalverben, trennbare Verben', ic: 'key-round', h: 30, ch: [
    [32, 'Wann? Präpositionen der Zeit', 'am Freitag um halb acht', 'A1'],
    [5, 'Modalverben: Formen und Satzklammer', 'Ich kann heute nicht kommen.', 'A1'],
    [6, 'Modalverben: können, wollen, möchten', 'Was kannst du – und was willst du?', 'A1'],
    [7, 'Modalverben: müssen, dürfen, sollen', 'Muss ich – oder soll ich?', 'A1'],
    [8, 'Trennbare Verben', 'Wir räumen heute auf.', 'A1'],
    [48, 'an, aus, auf, zu, da, weg: kurze Wörter mit sein und haben', 'Das Licht ist an.', 'A1'],
    [9, 'Imperativ: Bitten, Ratschläge, Aufforderungen', 'Komm! Kommt! Kommen Sie!', 'A1'] ] },
  { t: 'A1 · Erzählen: mit wem, wo und gestern', ic: 'map-pin', h: 160, ch: [
    [33, 'Immer Dativ: sieben Präpositionen', 'mit dem Bus zur Arbeit', 'A1'],
    [34, 'Immer Akkusativ: fünf Präpositionen', 'ein Tee ohne Zucker', 'A1'],
    [35, 'Wo? Ortsangaben mit Dativ', 'Die Katze sitzt auf dem Tisch.', 'A1'],
    [25, 'Präteritum von sein und haben', 'Gestern war ich müde und hatte keine Zeit.', 'A1'],
    [26, 'Vergangenes erzählen: haben + Partizip', 'Ich habe Pizza gemacht.', 'A1'],
    [44, 'Konjunktionen auf Position 0: und, aber, oder, denn', 'Hauptsatz + und/aber/oder/denn + Hauptsatz', 'A1'] ] },
  { t: 'A2 · Satzbau und Nebensätze', ic: 'git-branch', h: 200, ch: [
    [13, 'Die Satzklammer: Verb auf Position 2, Teil 2 am Ende', 'Ich muss heute noch Brot kaufen.', 'A2'],
    [45, 'Position 1: Folge, Warnung und Reihenfolge', 'deshalb nehme ich … · sonst kommst du …', 'A2'],
    [46, 'weil, dass, wenn: Nebensätze mit Verb am Ende', '…, weil ich müde bin.', 'A2'],
    [50, 'Modalpartikeln: denn, doch, mal', 'Wo wohnst du denn?', 'A2'] ] },
  { t: 'A2 · Dativ und Akkusativ im Satz', ic: 'users', h: 280, ch: [
    [22, 'Verben mit Dativ und Akkusativ', 'Ich leihe meiner Schwester mein Rad.', 'A2'],
    [23, 'Verben mit Dativ', 'Ich helfe dir, und das gefällt mir.', 'A2'],
    [24, 'Fragen nach Menschen und Dingen: wer, wen, wem, was', 'Wer? Wen? Wem? Was?', 'A2'],
    [31, 'Reflexive Verben: mich, dich, sich …', 'Ich ziehe mich schnell um.', 'A2'] ] },
  { t: 'A2 · Perfekt und Präteritum', ic: 'history', h: 24, ch: [
    [27, 'Perfekt mit sein: wenn sich etwas ändert', 'Ich bin nach Deutschland geflogen.', 'A2'],
    [28, 'Das Partizip: Formen für das Perfekt', 'gekocht, abgeholt, verkauft, studiert', 'A2'],
    [29, 'Modalverben in der Vergangenheit', 'Wir durften nicht – er wollte nicht.', 'A2'],
    [30, 'Präsens, Perfekt, Präteritum: welche Zeit wann?', 'Erzählen über gestern', 'A2'] ] },
  { t: 'A2 · Wo? Wohin? Woher?', ic: 'navigation', h: 140, ch: [
    [36, 'Wo oder wohin? Neun Präpositionen mit zwei Fällen', 'im Garten – in den Garten', 'A2'],
    [37, 'Wohin? in, nach, an, auf und zu', 'nach Accra, zur Oma, ans Ufer', 'A2'],
    [38, 'Wo? in, an, auf und bei', 'beim Zahnarzt, in Accra, am Ufer', 'A2'],
    [39, 'Woher? aus und von', 'aus der Garage, vom Spielplatz', 'A2'] ] },
  { t: 'A2 · Adjektive und Vergleiche', ic: 'palette', h: 330, ch: [
    [40, 'Adjektivendungen im Nominativ und Akkusativ', 'ein warmer Mantel, den warmen Mantel', 'A2'],
    [41, 'Adjektivendungen in allen drei Fällen', 'mit einem kleinen Hund · am ersten Mai', 'A2'],
    [42, 'Der Komparativ: Vergleiche mit als und wie', 'heller als, genauso schnell wie', 'A2'] ] },
  { t: 'A2 · Neue Wörter bilden', ic: 'puzzle', h: 44, ch: [
    [51, 'Wortbildung mit Endungen', 'die Maus → das Mäuschen · lesen → das Lesen', 'A2'] ] },
  { t: 'B1 · Erzählen in der Vergangenheit', ic: 'book-open-text', h: 24, ch: [
    [54, 'Präteritum: erzählen und schreiben', 'sie spielte, er fuhr, wir dachten', 'B1'],
    [55, 'Plusquamperfekt: was noch früher war', 'Ich hatte den Schlüssel vergessen.', 'B1'] ] },
  { t: 'B1 · Verben genauer', ic: 'layers', h: 4, ch: [
    [56, 'Reflexivpronomen: mich oder mir?', 'Ich ziehe mich an – ich ziehe mir die Jacke an.', 'B1'],
    [57, 'Verben mit Präfix: trennbar oder untrennbar?', 'Ich mache auf – ich verkaufe.', 'B1'],
    [58, 'Verben mit fester Präposition', 'warten auf, denken an, träumen von', 'B1'],
    [59, 'Wörter mit da(r)- und wo(r)-', 'darauf, worüber, dabei …', 'B1'],
    [66, 'lassen: nicht mitnehmen, erlauben, machen lassen', 'Ich lasse mein Fahrrad reparieren.', 'B1'],
    [67, 'Position und Richtung: liegen oder legen?', 'Wo? und Wohin?', 'B1'] ] },
  { t: 'B1 · Konjunktiv II', ic: 'sparkles', h: 350, ch: [
    [60, 'Die Formen des Konjunktivs II', 'Ich hätte gern … – ich wäre gern …', 'B1'],
    [61, 'Konjunktiv II: Wünsche, Bitten, Ratschläge', 'Ich wäre jetzt gern am Meer.', 'B1'] ] },
  { t: 'B1 · Passiv, Futur und werden', ic: 'settings', h: 190, ch: [
    [62, 'Passiv Präsens: werden + Partizip II', 'Das Brot wird frisch gebacken.', 'B1'],
    [63, 'Passiv in der Vergangenheit: wurde … und ist … worden', 'wurde gebaut – ist gebaut worden', 'B1'],
    [64, 'Futur I: Zukunft und Vermutung', 'Er wird wohl im Stau stehen.', 'B1'],
    [65, 'Die vielen Gesichter von werden', 'Prozess, Passiv oder Futur?', 'B1'] ] },
  { t: 'B1 · Nomen und Adjektive', ic: 'palette', h: 330, ch: [
    [43, 'Der Superlativ: am …sten und der …ste', 'am schnellsten, die höchste Brücke', 'B1'],
    [68, 'Der Genitiv: Wessen …?', 'die Jacke meiner Schwester', 'B1'],
    [69, 'Die n-Deklination', 'den Polizisten, dem Kunden', 'B1'],
    [70, 'Adjektive als Nomen: der Bekannte, ein Bekannter', 'eine Verwandte, ein Verwandter', 'B1'],
    [71, 'Adjektive als Nomen: etwas Neues, nichts Besonderes', 'Ich habe etwas Schönes für dich!', 'B1'],
    [84, 'Adjektivendungen: mit Artikel, mit ein/kein, ohne Artikel', 'der heiße Tee, ein heißer Tee, heißer Tee', 'B1'],
    [85, 'Partizip 1 vor dem Nomen', 'wartende Gäste, ein klingelndes Handy', 'B1'] ] },
  { t: 'B1 · Nebensätze und Infinitive', ic: 'git-branch', h: 200, ch: [
    [72, 'Indirekte Fragen mit Fragewort und ob', 'Kannst du mir sagen, wann der Kurs beginnt?', 'B1'],
    [73, 'Infinitiv mit zu', 'Ich habe keine Lust, heute zu kochen.', 'B1'],
    [74, 'Infinitiv ohne zu: Modalverben, lassen, gehen, sehen, hören, bleiben', 'Wir gehen heute Abend tanzen.', 'B1'],
    [75, 'Relativsätze mit der, das, die (Nominativ)', 'die Frau, die neben mir wohnt', 'B1'],
    [76, 'Relativpronomen im Akkusativ, Dativ und mit Präposition', 'die Freundin, mit der ich lerne', 'B1'],
    [77, 'Zeitsätze mit wenn und als', 'als ich klein war … wenn ich Zeit habe …', 'B1'],
    [78, 'Zeitsätze: bevor, nachdem, während, seit(dem)', 'Was passiert vorher, nachher, gleichzeitig?', 'B1'],
    [79, 'Ziele ausdrücken: um … zu und damit', 'Wozu machst du das?', 'B1'] ] },
  { t: 'B1 · Konnektoren und Vergleiche', ic: 'link', h: 262, ch: [
    [80, 'Zweiteilige Konnektoren: beides, keins oder eins', 'weder Kaffee noch Tee', 'B1'],
    [81, 'je … desto / je … umso', 'Je öfter, desto leichter.', 'B1'] ] },
  { t: 'B1 · Genau sagen: Verneinung und Ortsadverbien', ic: 'crosshair', h: 160, ch: [
    [52, 'Verneinung: nie, nichts, noch nicht, nicht mehr', 'Bist du schon fertig? – Noch nicht.', 'B1'],
    [53, 'Ortsadverbien: oben – nach oben, dort – dorthin', 'oben · nach oben · dort · dorthin', 'B1'] ] },
  { t: 'B1 · Präpositionen mit Genitiv und Zeit', ic: 'clock', h: 140, ch: [
    [82, 'Präpositionen mit Genitiv: wegen, trotz, während …', 'trotz des Windes, während der Pause', 'B1'],
    [83, 'Wann? Zeitpräpositionen mit Dativ und Genitiv', 'seit Montag, beim Kochen, innerhalb eines Tages', 'B1'] ] },
  /* end A1–B1 */

  /* B2–C1: authored native lessons; source chapter numbers are metadata. */
  {"t":"Wortpositionen im Satz · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[86,"Die Satzklammer im Hauptsatz","","B2"],[87,"Sätze verbinden: Konnektoren auf Position 0, Position 1 und im Nebensatz","","B2"],[88,"Dativ und Akkusativ in der Satzmitte: Nomen und Pronomen","","B2"],[89,"Zeit, Grund, Art und Ort: Angaben in der Satzmitte","","B2"],[90,"Enge Begleiter des Verbs und ihre Position","","B2"],[91,"Satznegation und Teilnegation mit nicht","","B2"]]},
  {"t":"Konjunktiv II · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[94,"Konjunktiv II: würde-Form und einfache Formen","","B2"],[95,"Konjunktiv II in der Vergangenheit: hätte oder wäre + Partizip II","","B2"],[96,"Konjunktiv II im Alltag: bitten, vorschlagen, raten, kritisieren","","B2"],[97,"Wünsche und irreale Bedingungen im Konjunktiv II","","B2"],[98,"Irreale Vergleiche mit als ob, als wenn und als","","B2"]]},
  {"t":"Passiv · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[99,"Passiv: Formen, Gebrauch und der Handelnde","","B2"],[100,"Passiv mit Modalverben: Gebote, Verbote, Möglichkeiten","","B2"],[105,"Passiv ohne werden: sich lassen, sein + zu, -bar","","B2"]]},
  {"t":"Präpositionen · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[109,"Wo oder wohin? Präpositionen mit Dativ und Akkusativ","","B2"],[110,"Ortsangaben: aus, bei, nach, von, zu und Co.","","B2"],[111,"Lage, Grenzen und Wege genau beschreiben","","B2"],[112,"Zeitpunkte und Zeiträume mit Präpositionen","","B2"],[113,"Beginn, Ende, Frist und Dauer","","B2"],[114,"Gründe, Anlässe und Ursachen mit Präpositionen","","B2"],[116,"Stellung der Präposition: davor, dahinter, drumherum","","B2"]]},
  {"t":"Ergänzungen · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[120,"Satzbaupläne: welche Ergänzungen ein Verb verlangt","","B2"],[122,"Präpositionalobjekte: fragen, verweisen, erweitern","","B2"],[123,"Feste Präpositionen mit Akkusativ: auf, für, gegen, über, um, an","","B2"],[124,"Feste Präpositionen mit Dativ: mit, bei, nach, von, zu und Co.","","B2"]]},
  {"t":"Zeiten · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[125,"Perfekt, Plusquamperfekt und Präteritum bilden","","B2"],[126,"Das Perfekt der Modalverben","","B2"],[127,"Perfekt, Präteritum oder Plusquamperfekt? Die passende Vergangenheit wählen","","B2"],[128,"Futur I: vermuten, versprechen, vorhersagen","","B2"]]},
  {"t":"Modalverben und Verbpräfixe · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[130,"Modalverben: Pflicht, Erlaubnis, Fähigkeit und Wunsch","","B2"],[131,"Vermutungen über die Gegenwart mit Modalverben","","B2"],[133,"Das Verb lassen: acht Bedeutungen und das Perfekt","","B2"],[134,"Präfixverben: getrennt oder zusammen?","","B2"]]},
  {"t":"Nomen, Artikel und Pronomen · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[136,"Das Genus erkennen: Regeln für der, die und das","","B2"],[137,"Bestimmt, unbestimmt oder ohne Artikel","","B2"],[138,"Der Genitiv: Formen, Namen und Relativsätze","","B2"],[139,"Die n-Deklination: maskuline Nomen mit -(e)n","","B2"],[140,"Normale Nomen, n-Deklination und Adjektive als Nomen","","B2"],[141,"Pronomen, die ein Nomen vertreten: einer, welche, keins, meins","","B2"],[142,"Über Menschen allgemein sprechen: jeder, alle, jemand, niemand","","B2"],[143,"Für Menschen und für Dinge: alle und alles, beide und beides","","B2"]]},
  {"t":"Adjektive · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[144,"Adjektivendungen: Wer zeigt das Signal – Artikel oder Adjektiv?","","B2"],[146,"Komparativ und Superlativ: steigern und vergleichen","","B2"],[147,"Partizip I und II als Adjektiv: wartend oder bestellt?","","B2"]]},
  {"t":"Indirekte Rede · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[148,"Indirekte Rede in der Gegenwart: Konjunktiv I und Ersatzformen","","B2"],[149,"Indirekte Rede in der Vergangenheit","","B2"]]},
  {"t":"Nebensätze · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[151,"Wann passiert was? Nebensätze der Zeit","","B2"],[152,"Begründen und einräumen: weil, da und obwohl","","B2"],[153,"Folgen ausdrücken: sodass und so …, dass","","B2"],[154,"Bedingung oder Gegensatz: falls, nur wenn, außer wenn, während","","B2"],[155,"Mittel und Methode: indem und dadurch dass","","B2"],[156,"Wann steht zu vor dem Infinitiv?","","B2"],[157,"dass-Satz oder Infinitivgruppe?","","B2"],[158,"Ziel, Ersatz und fehlende Folge","","B2"],[159,"Relativsätze mit der, den, dem und denen","","B2"],[160,"Relativsätze mit dessen und deren","","B2"],[161,"Relativsätze mit wo, was, wo(r)- und als","","B2"]]},
  {"t":"Wörter und Wortverbindungen · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[162,"Zweiteilige Konnektoren von sowohl … als auch bis je … desto","","B2"],[163,"Verneinen mit nie, nirgends, niemand und kein … mehr","","B2"],[164,"Unbestimmt bleiben mit irgendwer, irgendwo und irgendein","","B2"],[165,"Wo oder wohin? Ortsadverbien und Lageverben","","B2"],[166,"Das Wörtchen es: Pronomen, Platzhalter, Verweis","","B2"],[167,"Funktionsverbgefüge: Bauform, Stellung, Verneinung","","B2"],[169,"Da-Wörter und ihre Bezüge","","B2"],[170,"Modalpartikeln im Gespräch","","B2"]]},
  {"t":"Schreiben und Sprechen · B2","ic":"book-open","h":40,"adv":true,"lv":"B2","ch":[[176,"Wo ein Komma steht und wo nicht","","B2"]]},
  {"t":"Wortpositionen im Satz · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[401,"Verb-Erst-Sätze: Wunsch und Bedingung ohne wenn","","C1"],[407,"auch und andere Fokuspartikeln im Mittelfeld","","C1"],[408,"Bekannt und neu: Informationen im Satz anordnen","","C1"]]},
  {"t":"Konjunktiv II · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[410,"Irreale Vergangenheit im Passiv und mit Modalverben","","C1"],[412,"Es hätte nichts geändert: selbst wenn und auch wenn","","C1"],[413,"Irreale Folgen mit als dass und Beinahe-Ereignisse","","C1"]]},
  {"t":"Passiv · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[414,"Passiv: Vorzeitigkeit, Vermutung und Redewiedergabe","","C1"],[415,"Modalpassiv: doppelter Infinitiv, Redewiedergabe und sollen statt wollen","","C1"],[417,"Passivbedeutung ohne werden","","C1"],[418,"Das unpersönliche Passiv","","C1"],[419,"Grenzen des Passivs","","C1"]]},
  {"t":"Präpositionen · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[426,"Quellen nennen und Bezüge herstellen","","C1"],[427,"um … willen: Rücksicht und Beweggrund im Genitiv","","C1"],[428,"Präpositionen mit durchsichtiger Bedeutung","","C1"],[429,"Was in, an, auf, über, unter und vor alles bedeuten","","C1"],[430,"Von um bis zu: sieben kleine Wörter mit vielen Bedeutungen","","C1"]]},
  {"t":"Ergänzungen · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[431,"Zwei Akkusative in einem Satz","","C1"],[432,"Das Genitivobjekt: Verben im gehobenen Stil","","C1"]]},
  {"t":"Zeiten · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[437,"Doppelter Infinitiv: sehen, hören, lassen und der Nebensatz","","C1"],[439,"Futur II: Vermutungen über Vergangenes und Abschlüsse in der Zukunft","","C1"],[440,"Alle Zeitformen im System: Bildung, Bedeutung, Passiv und Konjunktiv","","C1"]]},
  {"t":"Modalverben und Verbpräfixe · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[441,"Modalverben in Sprichwörtern und festen Wendungen","","C1"],[443,"Vermutungen über die Vergangenheit mit Modalverben","","C1"],[445,"Was untrennbare Präfixe bedeuten","","C1"],[446,"Präfixe, die trennbar und untrennbar sein können","","C1"]]},
  {"t":"Nomen, Artikel und Pronomen · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[449,"Genitivpronomen und gehobene Genitivfügungen","","C1"],[453,"Den Bezug halten: man … man, jeder … er, alle … sie","","C1"]]},
  {"t":"Adjektive · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[456,"Begleiter vor dem Adjektiv: dieser, irgendein, mehrere, lauter","","C1"],[457,"Zusammengesetzter Superlativ und absoluter Komparativ","","C1"]]},
  {"t":"Indirekte Rede · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[461,"Bitten, Hörensagen und Eigenlob indirekt wiedergeben","","C1"]]},
  {"t":"Nebensätze · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[463,"Gründe nachschieben und Einwände einschränken: zumal, wobei, ungeachtet dessen","","C1"],[464,"Folgen weiterführen und verneinen: weshalb, weswegen, zu …, als dass","","C1"],[465,"Förmliche Bedingungen und Kontraste: sofern, sollte …, wohingegen","","C1"],[466,"Weiterführendes wodurch: Mittel oder Ursache","","C1"],[467,"Ersatzinfinitiv und Infinitiv Perfekt","","C1"],[468,"Wer handelt in der Infinitivgruppe?","","C1"],[471,"Genitiv-Relativsätze ohne folgendes Nomen","","C1"],[472,"Verallgemeinernde Relativsätze mit wer und was","","C1"]]},
  {"t":"Wörter und Wortverbindungen · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[473,"Je … desto mit Artikel und nicht nur … sondern auch mit ganzem Satz","","C1"],[475,"irgend- fehlerfrei: Richtung, Artikel und Pronomen","","C1"],[479,"Funktionsverbgefüge: Handlung, Vorgang, Zustand","","C1"]]},
  {"t":"Sätze umformen · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[482,"Nominalstil: Verben werden zu Nomen","","C1"],[483,"Nomengruppen mit Attributen aufbauen und auflösen","","C1"],[484,"Zeitliche Beziehungen: Präposition, Konnektor oder Adverb","","C1"],[485,"Grund, Folge, Gegengrund und Gegensatz in drei Formen","","C1"],[486,"Bedingung, Zweck, Mittel und Vergleich ausdrücken","","C1"]]},
  {"t":"Schreiben und Sprechen · C1","ic":"book-open","h":160,"adv":true,"lv":"C1","ch":[[487,"Kommas in langen Sätzen und Argumentationstexten","","C1"],[488,"Gesprochenes Deutsch verstehen und in Standardsprache übertragen","","C1"]]},
  {"t":"Nachschlagen und trainieren","ic":"library","h":40,"ref":true,"ch":[[101,"Unregelmäßige Verben","Präteritum, Partizip, haben oder sein – mit Trainer","Liste"],[102,"Verben mit Dativ","helfen, danken, gefallen … – mit Trainer","Liste"],[103,"Verben mit Dativ und Akkusativ","jemandem etwas geben … – mit Trainer","Liste"],[104,"Verben mit Präpositionen","warten auf, denken an … – mit Trainer","Liste"],[106,"Ordinalzahlen und Datum","der erste, am zweiten Mai – mit Trainer","Liste"],[180,"Grammatikbegriffe: Namen aus anderen Büchern","","Liste"],[181,"Satzbau im Überblick: alle Felder auf einen Blick","","Liste"],[182,"Präpositionen nach Fällen geordnet","","Liste"],[183,"Feste Präpositionen: die Liste nach Präpositionen","","Liste"],[184,"Wörter mit fester Präposition: Register von A bis Z","","Liste"],[185,"Besondere Ergänzungen: Dativ, Genitiv und zwei Akkusative","","Liste"],[186,"Stammformen nach Vokalreihen","","Liste"],[187,"Starke und gemischte Verben: alle Stammformen von A bis Z","","Liste"]]}
];
const B2C1_READY = [86,401,87,88,89,90,91,407,408,94,95,410,96,97,412,98,413,99,414,100,415,105,417,418,419,109,110,111,112,113,114,426,116,427,428,429,430,120,431,432,122,123,124,125,126,437,127,128,439,440,130,441,131,443,133,134,445,446,136,137,138,449,139,140,141,142,453,143,144,456,146,457,147,148,149,461,151,152,463,153,464,154,465,155,466,156,467,157,468,158,159,160,471,161,472,162,473,163,164,475,165,166,167,479,169,170,482,483,484,485,486,176,487,488,180,181,182,183,184,185,186,187];   // B2–C1 grammar chapters that are finished
const READY = Object.fromEntries([...B2C1_READY, ...Array.from({ length: 85 }, (_, i) => i + 1), 101, 102, 103, 104, 106, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273].map(n => [n, 1]));   // chapters that exist so far
const TOTAL = GROUPS.reduce((s, g) => s + (g.ref || g.vocab ? 0 : g.ch.length), 0);
/* level gating: a learner enrolled at level X sees chapters up to X; no level = everything open */
const LVS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const myLevel = () => (window.KONTO && KONTO.level && KONTO.level()) || null;
const chLevel = n => { for (const g of GROUPS) for (const c of g.ch) if (c[0] === n) return c[3]; return null; };
const lvOpen = l => !!window.APP_CONFIG?.openAccess || !!(window.KONTO && KONTO.profile() && (LVS.includes(l) ? KONTO.canOpen(l) : KONTO.profile().role !== 'learner' || KONTO.unlocked().length));
const allowed = n => lvOpen(chLevel(n));
const topicNo = n => n >= 281 && n <= 293 ? n - 280 : n > 260 ? n - 260 : n > 240 ? n - 240 : n > 220 ? n - 220 : n - 200;
const en = () => !!(window.KONTO && KONTO.lang && KONTO.lang() === 'en');
/* Explanations in the learner's language (A1–B1 grammar, js/lesson-help.js). The German lesson object is never changed:
   render() draws a translated view of its explanation texts, and the exercises, answers and grading stay the same. */
const HL = () => window.LessonHelp;
const helpLang = () => { const l = window.KONTO?.helpLang ? KONTO.helpLang() : HL()?.stored(); return HL()?.LANGS.includes(l) ? l : 'de'; };
let uiLang = 'de', curView = null;   // the language and the translated view of the chapter on screen
const U = (s, ...v) => (HL() ? HL().ui(uiLang, s, ...v) : v.length ? s.replace(/%(\d)/g, (m, i) => v[i - 1]) : s);
const lockBtn = l => window.KONTO && KONTO.lockSheet ? `<button class="btn sm gr-unl" data-unlock="${l}">${icn(KONTO.lvState(l) === 'pending' ? 'hourglass' : 'lock-open')} ${KONTO.lvState(l) === 'pending' ? (en() ? 'Requested' : 'Angefragt') : KONTO.org && KONTO.org() ? (en() ? 'Ask my teacher' : 'Lehrkraft fragen') : (en() ? 'Enroll' : 'Einschreiben')}</button>` : '';
const isRef = n => !!chInfo(n)?.g.ref;                       // the four reference lists
const A1B1_NO = {"1":1,"2":2,"3":3,"4":4,"5":18,"6":19,"7":20,"8":21,"9":23,"10":5,"11":6,"12":7,"13":31,"14":8,"15":10,"16":11,"17":13,"18":14,"19":15,"20":16,"21":17,"22":35,"23":36,"24":37,"25":28,"26":29,"27":39,"28":40,"29":41,"30":42,"31":38,"32":24,"33":25,"34":26,"35":27,"36":43,"37":44,"38":45,"39":46,"40":47,"41":48,"42":49,"43":65,"44":30,"45":32,"46":33,"47":12,"48":22,"49":9,"50":34,"51":50,"52":82,"53":83,"54":51,"55":52,"56":53,"57":54,"58":55,"59":56,"60":59,"61":60,"62":61,"63":62,"64":63,"65":64,"66":57,"67":58,"68":66,"69":67,"70":68,"71":69,"72":72,"73":73,"74":74,"75":75,"76":76,"77":77,"78":78,"79":79,"80":80,"81":81,"82":84,"83":85,"84":70,"85":71};
const SOURCE_NO = {"86":1,"87":2,"88":3,"89":4,"90":5,"91":6,"94":9,"95":10,"96":11,"97":12,"98":13,"99":14,"100":15,"105":16,"109":20,"110":21,"111":22,"112":23,"113":24,"114":25,"116":27,"120":31,"122":33,"123":34,"124":35,"125":36,"126":37,"127":38,"128":39,"130":41,"131":42,"133":44,"134":45,"136":47,"137":48,"138":49,"139":50,"140":51,"141":52,"142":53,"143":54,"144":55,"146":57,"147":58,"148":59,"149":60,"151":62,"152":63,"153":64,"154":65,"155":66,"156":67,"157":68,"158":69,"159":70,"160":71,"161":72,"162":73,"163":74,"164":75,"165":76,"166":77,"167":78,"169":80,"170":81,"176":87,"401":1,"407":7,"408":8,"410":10,"412":12,"413":13,"414":14,"415":15,"417":17,"418":18,"419":19,"426":26,"427":27,"428":28,"429":29,"430":30,"431":31,"432":32,"437":37,"439":39,"440":40,"441":41,"443":43,"445":45,"446":46,"449":49,"453":53,"456":56,"457":57,"461":61,"463":63,"464":64,"465":65,"466":66,"467":67,"468":68,"471":71,"472":72,"473":73,"475":75,"479":79,"482":82,"483":83,"484":84,"485":85,"486":86,"487":87,"488":88};
const A1_WAY = [1, 2, 3, 10, 49, 15, 14, 16, 11, 12, 19, 47, 17, 4, 18, 20, 21, 32, 5, 6, 7, 8, 48, 9, 33, 34, 35, 25, 26, 44];   // A1 in the order it is learned, as in GROUPS
const fileNo = n => A1B1_NO[n];                               // names the files of an A1 chapter (steps, pictures, films) and never changes
const gNo = n => A1_WAY.indexOf(n) + 1 || A1B1_NO[n] || SOURCE_NO[n] || n;              // B2–C1 chapters 105–177 are shown as 101–173
const numLabel = n => isV(n) ? String(topicNo(n)) : isRef(n) ? icn('book-marked') : String(gNo(n));
const chInfo = n => { for (const g of GROUPS) for (const c of g.ch) if (c[0] === n) return { g, c }; return null; };

/* ---------- styles ---------- */
const CSS = `
.gr-now{display:grid;grid-template-columns:minmax(120px,34%) minmax(0,1fr);align-items:center;gap:1.1rem;padding:.8rem;margin:1rem 0;border:1px solid var(--line);border-radius:1.2rem;background:var(--card);color:var(--fg);text-decoration:none}
.gr-now:hover{border-color:var(--ac)}
.gr-now img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:.8rem}
.gr-now>span{display:grid;gap:.25rem;justify-items:start;min-width:0}
.gr-now small{font-size:.8rem;font-weight:600;color:var(--mut)}
.gr-now strong{font:700 1.45rem/1.15 Fraunces,serif;overflow-wrap:anywhere}
.gr-now em{display:inline-flex;align-items:center;gap:.45rem;min-height:44px;padding:.5rem 1.05rem;margin-top:.35rem;border-radius:999px;background:var(--brand,var(--ac));color:var(--brand-ink,#fff);font-style:normal;font-weight:650;font-size:.95rem}
.gr-far{display:block;width:min(100%,14rem);height:7px;border-radius:9px;background:linear-gradient(90deg,var(--ok,#1b9a6c) var(--p),var(--line) 0);margin-top:.3rem}
.gr-now .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.gr-part{margin:.6rem 0;border:1px solid var(--line);border-radius:1.1rem;background:var(--card)}
.gr-part summary{display:flex;align-items:center;gap:.7rem;min-height:52px;padding:.5rem 1rem;cursor:pointer;list-style:none}
.gr-part summary::-webkit-details-marker{display:none}
.gr-part summary small{color:var(--mut)}.gr-part summary .lic{margin-left:auto;color:var(--mut);transition:transform .15s}.gr-part[open] summary .lic{transform:rotate(180deg)}
.gr-part ol{list-style:none;margin:0;padding:0 .5rem .5rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr));gap:.1rem .5rem}
.gr-part li a{display:flex;align-items:center;gap:.8rem;min-height:48px;padding:.35rem .5rem;border-radius:.8rem;color:var(--fg);text-decoration:none;line-height:1.3}
.gr-part li a:hover{background:var(--panel)}.gr-part li a.next{background:var(--ac-salt);font-weight:650}
.gr-part .no{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:50%;background:var(--panel);color:var(--mut);font-size:.85rem;font-weight:650}
.gr-part .no.ok{background:#1b9a6c;color:#fff}.gr-part li small{margin-left:auto;color:var(--mut)}
@media(max-width:480px){.gr-now{grid-template-columns:minmax(0,1fr);gap:.8rem}.gr-now strong{font-size:1.35rem}.gr-now em{margin-top:.5rem}}
.gr-reading{margin:-.15rem 0 1.15rem}
.gr-reading .btn{white-space:normal;text-align:left;height:auto;min-height:42px}
#main:has(.gr-liv-frame){padding-top:0}
#view:has(>.gr-liv-frame){padding:0;max-width:none}
.gr-liv-frame{width:100%;height:calc(100vh - 74px);height:calc(100dvh - 74px);min-height:420px;border:0;display:block;background:#f7f9ff}
.gr-liv-switch{display:flex;align-items:center;flex-wrap:wrap;gap:.7rem;margin:.6rem 0 .9rem}

:root{--nom:#b8730a;--nom-s:#fcf0d9;--dat:#7c3aed;--dat-s:#f1eafe;--akk:#0b8579;--akk-s:#dcf3ef;
  --cream:#fbf4e3;--cream-b:#ecdcb8;--cream-ink:#5a4626;--sky1:#fdf1d6;--sky2:#f9e2bd;--sun:#f6b94a;--cloud:#fffaf0;
  --hill1:#a9cf8f;--hill2:#cde3a8;--skin1:#8a5a3c;--skin2:#a86f48;--hair1:#f2efe9;--hair2:#2b1d16;--pants:#3d4656;--ink:#2a2f38;
  --skin3:#c48a5a;--skin3b:#d9a274;--skin4:#f1cfae;--skin4b:#f6dcc2;--hair3:#8a5a2b;--hair4:#e3b04b;--wall:#fbefd8;--floor:#e7c99a;--wood:#b07a46;--metal:#9aa6b4}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){--nom:#f2b450;--nom-s:#382a12;--dat:#b79bff;--dat-s:#2a1f47;--akk:#4fd1c0;--akk-s:#11332f;
  --cream:#1e1b15;--cream-b:#3a3223;--cream-ink:#e3d3b2;--sky1:#1e2638;--sky2:#2d2f45;--sun:#e8c46a;--cloud:#3a4258;
  --hill1:#2f4a35;--hill2:#3a5a3f;--skin1:#7a4e33;--skin2:#93603f;--hair1:#e7e3db;--hair2:#140d09;--pants:#1c222d;--ink:#e8ecf2;--skin3:#a8754b;--skin3b:#bb8758;--skin4:#d9b391;--skin4b:#e3c3a5;--hair3:#6e4520;--hair4:#c9973a;--wall:#232634;--floor:#3a3127;--wood:#7d5631;--metal:#5d6876}}
:root[data-theme="dark"]{--nom:#f2b450;--nom-s:#382a12;--dat:#b79bff;--dat-s:#2a1f47;--akk:#4fd1c0;--akk-s:#11332f;
  --cream:#1e1b15;--cream-b:#3a3223;--cream-ink:#e3d3b2;--sky1:#1e2638;--sky2:#2d2f45;--sun:#e8c46a;--cloud:#3a4258;
  --hill1:#2f4a35;--hill2:#3a5a3f;--skin1:#7a4e33;--skin2:#93603f;--hair1:#e7e3db;--hair2:#140d09;--pants:#1c222d;--ink:#e8ecf2;--skin3:#a8754b;--skin3b:#bb8758;--skin4:#d9b391;--skin4b:#e3c3a5;--hair3:#6e4520;--hair4:#c9973a;--wall:#232634;--floor:#3a3127;--wood:#7d5631;--metal:#5d6876}
.cs{border-radius:.35em;padding:0 .22em;box-decoration-break:clone;-webkit-box-decoration-break:clone;font-weight:600}
.cs.n{background:var(--nom-s);color:var(--nom);box-shadow:inset 0 -2px 0 var(--nom)}
.cs.d{background:var(--dat-s);color:var(--dat);box-shadow:inset 0 -2px 0 var(--dat)}
.cs.a{background:var(--akk-s);color:var(--akk);box-shadow:inset 0 -2px 0 var(--akk)}
#view a.btn,.gr-pop a.btn{text-decoration:none}
.gr-ue[data-type=cases] .gr-ib{line-height:2.75}
.gr-toc{scrollbar-width:none}.gr-toc::-webkit-scrollbar{display:none}
.gw{cursor:pointer;border-radius:.2em;transition:background .12s}
.gw:hover{background:color-mix(in srgb,var(--ac) 14%,transparent)}
.gr-eyebrow{font-size:.74rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);margin:0 0 .35rem}
.gr-lv{display:inline-block;font-size:.7rem;font-weight:700;padding:.12rem .45rem;border-radius:999px;letter-spacing:.03em}
.gr-lv.Liste{background:var(--line2);color:var(--mut)}
.gr-lv.A1{background:#e3f4ea;color:#0f7a4f}.gr-lv.A2{background:#e6eefe;color:#1d5bd6}.gr-lv.B1{background:#f6e8fd;color:#8b2fc9}.gr-lv.B2{background:#fdeee3;color:#b4520f}.gr-lv.C1{background:#fde7ea;color:#b4233c}
.gr-acc.locked{border:1px dashed var(--line);border-radius:1rem;margin:0 0 .6rem;background:var(--panel)}.gr-acc.locked .gr-lockrow{display:flex;align-items:center;gap:.6rem;padding:.75rem .9rem;flex-wrap:wrap;opacity:.9}
.gr-acc.locked .gr-gt{color:var(--mut)}.gr-acc.locked small{color:var(--mut)}.gr-lockrow .gr-unl{margin-left:auto}.gr-chip .lic{width:.8em;height:.8em;margin-right:.15rem;vertical-align:-1px}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .gr-lv.A1{background:#12301f;color:#5fd69b}:root:not([data-theme="light"]) .gr-lv.A2{background:#16233a;color:#7fb0ff}:root:not([data-theme="light"]) .gr-lv.B1{background:#2a1838;color:#d29bf5}:root:not([data-theme="light"]) .gr-lv.B2{background:#33210f;color:#f3a76b}:root:not([data-theme="light"]) .gr-lv.C1{background:#361620;color:#f58a9c}}
:root[data-theme="dark"] .gr-lv.A1{background:#12301f;color:#5fd69b}:root[data-theme="dark"] .gr-lv.A2{background:#16233a;color:#7fb0ff}:root[data-theme="dark"] .gr-lv.B1{background:#2a1838;color:#d29bf5}:root[data-theme="dark"] .gr-lv.B2{background:#33210f;color:#f3a76b}:root[data-theme="dark"] .gr-lv.C1{background:#361620;color:#f58a9c}
/* overview */
.gr-top{display:grid;grid-template-columns:1.25fr 1fr;gap:1.2rem;align-items:center;background:var(--cream);border:1px solid var(--cream-b);border-radius:1.5rem;padding:1.6rem 1.7rem;margin:.3rem 0 1.2rem;overflow:hidden}
.gr-top h1{font-family:Fraunces,serif;font-weight:700;font-size:2.4rem;letter-spacing:-.02em;margin:0 0 .5rem;line-height:1.05;color:var(--fg)}
.gr-top p{margin:0;color:var(--cream-ink);font-size:1rem;max-width:30rem}
.gr-top .gr-stats{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem}
.gr-stat{background:var(--card);border:1px solid var(--cream-b);border-radius:.8rem;padding:.45rem .7rem;font-size:.8rem;color:var(--mut)}
.gr-stat b{color:var(--fg);font-size:1rem;margin-right:.2rem}
.gr-topart svg{width:100%;height:auto;display:block}
.gr-feat{display:flex;gap:1rem;align-items:center;text-decoration:none;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:1.2rem;padding:.8rem;box-shadow:var(--shadow);margin-bottom:1.4rem;transition:transform .15s}
.gr-feat:hover{transform:translateY(-2px)}
.gr-feat .th{flex:0 0 9.5rem;border-radius:.8rem;overflow:hidden;line-height:0}
.gr-feat .th svg{width:100%;height:auto}
.gr-feat b{font-family:Fraunces,serif;font-size:1.25rem;display:block;margin:.15rem 0 .2rem}
.gr-feat p{margin:0;color:var(--mut);font-size:.9rem}
.gr-filter{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;margin:0 0 1rem}
.gr-chip{border:1px solid var(--line);background:var(--card);color:var(--mut);font-weight:600;font-size:.8rem;padding:.38rem .8rem;border-radius:999px}
.gr-chip.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.gr-filter input{flex:1 1 12rem;min-width:0;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:999px;padding:.45rem .9rem;font:inherit;font-size:.9rem}
.gr-grp{margin:0 0 1.5rem}
.gr-grp h2{display:flex;align-items:center;gap:.6rem;font-family:Fraunces,serif;font-weight:600;font-size:1.25rem;margin:0 0 .65rem}
.gr-grp h2 small{font-family:Inter,sans-serif;font-size:.78rem;color:var(--faint);font-weight:500;margin-left:auto}
.gr-grp .badge{width:2.1rem;height:2.1rem;font-size:1rem;border-radius:.7rem}
.gr-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(15.5rem,1fr));gap:.55rem}
.gr-card{display:flex;align-items:center;gap:.7rem;padding:.7rem .8rem;border:1px solid var(--line);background:var(--card);border-radius:.9rem;text-decoration:none;color:inherit;position:relative}
.gr-card .gr-num{font-family:Fraunces,serif;font-weight:700;font-size:1.25rem;color:hsl(var(--h) 55% 50%);width:2rem;text-align:center;flex:0 0 auto}
.gr-card .gr-ct{flex:1;min-width:0}.gr-card .gr-ct b{display:block;font-size:.9rem;line-height:1.25}
.gr-card .gr-ct small{display:block;color:var(--mut);font-size:.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gr-card.soon{opacity:.55}.gr-card.soon .gr-lv{filter:grayscale(.5)}
.gr-card.ready{border-color:color-mix(in srgb,var(--ac) 45%,var(--line));box-shadow:0 0 0 3px var(--ac-salt);transition:transform .15s}
.gr-card.ready:hover{transform:translateY(-2px)}
.gr-tagr{position:absolute;top:-.55rem;right:.6rem;background:var(--ac);color:#fff;font-size:.62rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:.12rem .45rem;border-radius:999px}
.gr-done{color:var(--ok);display:inline-flex}
/* chapter */
.gr-scenehead{margin:.1rem 0 .5rem}.gr-scenehead h1{font-family:Fraunces,serif;font-weight:700;font-size:1.7rem;line-height:1.1;letter-spacing:-.02em;margin:.1rem 0 0}
.gr-scene{margin:0 0 1.2rem}.gr-sceneframe{display:block;width:100%;border:0;border-radius:1rem;background:#f4efe4;box-shadow:0 1px 0 var(--line)}
@media(min-width:641px) and (max-height:480px){
  html:has(iframe[data-hero]) header nav.tabs{display:none!important}
  html:has(iframe[data-hero]) header .bar{padding-block:6px;min-height:52px}
}
.gr-scene-first{margin-bottom:2rem}.gr-parthead{display:flex;gap:.8rem;align-items:flex-start;margin:0 0 .75rem}
.gr-parthead h2{font-family:Fraunces,serif;font-weight:600;font-size:1.3rem;line-height:1.15;margin:0}
.gr-parthead .gr-eyebrow{margin:0 0 .15rem}.gr-parthead p:last-child{margin:.2rem 0 0;color:var(--mut);font-size:.95rem;max-width:44rem}
.gr-partno{flex:0 0 auto;width:2.1rem;height:2.1rem;border-radius:50%;display:grid;place-items:center;background:var(--ac);color:#fff;font-family:Fraunces,serif;font-weight:700;font-size:1.1rem;margin-top:.1rem}
.gr-open{margin:1.3rem 0 2rem}
.gr-welt{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);background:var(--card);border:1px solid var(--line);border-radius:1.1rem;overflow:hidden;box-shadow:var(--shadow);margin:1.2rem 0}
.gr-welt-pic{border:0;padding:0;cursor:pointer;background:#a9c8dd;min-height:15rem;position:relative}.gr-welt-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}.gr-welt-pic:hover img{transform:scale(1.03)}
.gr-welt-txt{padding:1.2rem 1.3rem;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:.65rem}.gr-welt-txt:only-child{grid-column:1/-1}.gr-welt-txt h2{margin:0;font-size:1.4rem}.gr-welt-txt p{margin:0}.gr-welt-txt small{color:var(--mut)}.gr-welt-txt [role=status]:empty{display:none}
@media(max-width:700px){.gr-welt{grid-template-columns:minmax(0,1fr)}.gr-welt-pic{min-height:0;aspect-ratio:2/1}.gr-welt-txt{padding:1rem 1.1rem 1.15rem}}
@media(prefers-reduced-motion:reduce){.gr-welt-pic img{transition:none}}
.gr-open-screen{position:relative;border-radius:1rem;overflow:hidden;background:#1d2731;aspect-ratio:16/9;max-width:calc((100vh - 190px)*16/9);max-width:calc((100dvh - 190px)*16/9);margin:0 auto;box-shadow:var(--shadow)}
.gr-open-screen video{display:block;width:100%;height:100%;object-fit:contain;background:#1d2731}
.gr-open-play{position:absolute;inset:0;width:100%;border:0;padding:0;cursor:pointer;display:grid;place-content:center;justify-items:center;gap:.7rem;color:#fff;font:inherit;background:linear-gradient(rgba(16,24,32,.12),rgba(16,24,32,.42))}
.gr-open-screen video:focus-visible{outline:3px solid var(--ac);outline-offset:-3px}
.gr-open-play[hidden],.gr-open-end[hidden]{display:none}
.gr-open-disc{width:74px;height:74px;border-radius:50%;display:grid;place-items:center;background:rgba(255,253,246,.94);color:#2f4a3f;box-shadow:0 6px 22px rgba(0,0,0,.35);transition:transform .15s}
.gr-open-disc svg{width:30px;height:30px;fill:currentColor;margin-left:4px}.gr-open-play:hover .gr-open-disc{transform:scale(1.06)}
.gr-open-play:focus-visible{outline:3px solid var(--ac);outline-offset:-5px;border-radius:1rem}
.gr-open-play.busy .gr-open-disc{animation:gr-open-busy 1.1s ease-in-out infinite alternate}@keyframes gr-open-busy{to{opacity:.55}}
.gr-open-label{font-weight:700;font-size:.98rem;padding:.3rem .85rem;border-radius:999px;background:rgba(20,30,38,.62);max-width:88%;text-align:center}.gr-open-play{grid-template-columns:100%}
.gr-open-end{position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;justify-content:center;align-content:center;background:rgba(20,30,38,.55)}
.gr-open-cap{display:none}
@media(max-width:600px){.gr-open{margin:1.1rem 0 1.6rem}.gr-open-screen{border-radius:.8rem}.gr-open-disc{width:62px;height:62px}.gr-parthead h2{font-size:1.15rem}.gr-parthead p:last-child{font-size:.9rem}
  /* The movie has its own small burned-in text. The phone version covers it
     inside the picture and lets native controls take over when tapped. */
  .gr-open-screen .gr-open-cap.on:not(:empty){position:absolute;inset:auto 0 0;display:grid;align-content:center;min-height:15%;margin:0;padding:.3rem .55rem .4rem;pointer-events:none;background:#0d1013;color:white;text-align:center;text-wrap:balance;overflow-wrap:anywhere;font:500 clamp(14px,3.6vw,17px)/1.24 system-ui,sans-serif}
  .gr-open-cap small{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .gr-open-cap i{font-style:normal;font-size:.88em;color:#dce8ee}
  .gr-open-cap b{color:#a3e8d9}.gr-open-cap u{color:#ffdf96;text-underline-offset:.15em}}
@media(prefers-reduced-motion:reduce){.gr-open-play.busy .gr-open-disc{animation:none}.gr-open-disc{transition:none}}
iframe.werk-max{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;z-index:2000!important;border-radius:0!important;margin:0!important;max-width:none!important}
.gr-hero-after{grid-template-columns:1fr!important}
@media(max-width:600px){.gr-scenehead h1{font-size:1.3rem}.gr-scenehead .gr-eyebrow{font-size:.72rem;margin:0}.gr-scene{margin-left:-.6rem;margin-right:-.6rem}.gr-sceneframe{border-radius:.8rem}}
.gr-hero{display:grid;grid-template-columns:1fr 1.05fr;gap:1.4rem;align-items:center;margin:.2rem 0 1rem}
.gr-hero h1{font-family:Fraunces,serif;font-weight:700;font-size:2.25rem;line-height:1.08;letter-spacing:-.02em;margin:.1rem 0 .25rem}
.gr-kick{font-family:Newsreader,serif;font-style:italic;font-size:1.35rem;color:var(--mut);margin:0 0 .8rem}
.gr-intro{font-size:1rem;margin:0 0 1rem}
/* Still illustrations use HTML for the teaching text so it wraps at phone sizes.
   Neither these rules nor the art kit are installed inside a film frame. */
.gr-still{display:grid;grid-template-columns:minmax(0,1fr);text-align:center;background:var(--card);color:var(--fg);overflow:hidden;overflow-wrap:anywhere}
.gr-still>img,.gr-still>svg{width:100%;height:auto;display:block;background:var(--cream)}
.gr-still>img{aspect-ratio:3/2;object-fit:cover}
.gr-still .gr-example{padding:.75rem 1rem;font:600 clamp(1rem,1.8vw,1.125rem)/1.38 Inter,system-ui,sans-serif;letter-spacing:-.01em;text-wrap:balance}
.gr-still .gr-example strong{color:var(--ac);font-weight:750}
.gr-still .gr-key{padding:.65rem 1rem;font:550 .92rem/1.4 Inter,system-ui,sans-serif;text-wrap:balance;background:var(--cream);border-top:1px solid var(--cream-b)}
.gr-concept>figure:has(.gr-still){width:min(100%,32rem);margin:1.5rem auto .85rem;border:1px solid var(--line);box-shadow:var(--shadow)}
.gr-time{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;padding:.95rem .4rem;background:var(--cream);font:550 .92rem/1.35 Inter,system-ui,sans-serif;hyphens:auto}
.gr-time span{position:relative;padding-top:.15rem;color:var(--fg)}
.gr-time span::before{content:'';display:block;margin:0 auto .55rem;width:.75rem;height:.75rem;border-radius:50%;background:var(--mut);position:relative;z-index:1}
.gr-time span:nth-child(2)::before{background:var(--ac);box-shadow:0 0 0 4px var(--card)}
.gr-time::before{content:'';position:absolute;inset:calc(1.475rem - 1px) 17% auto;height:2px;background:var(--line)}
.gr-phrase{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:.45rem;padding:.9rem .7rem;background:var(--cream);border-top:1px solid var(--cream-b)}
.gr-phrase>span{min-width:0;padding:.32rem .45rem;color:var(--term);background:var(--card);border:1px solid var(--line);border-radius:.45rem;font:550 1rem/1.4 Inter,system-ui,sans-serif;hyphens:auto}
.gr-phrase strong,.gr-roles strong{color:var(--ac)}
.gr-scale{display:grid;gap:.65rem;padding:1rem;border-block:1px solid var(--cream-b);background:var(--cream)}
.gr-scale>span{display:grid;grid-template-columns:46% 1fr;align-items:center;gap:.6rem;text-align:left;font:550 .95rem/1.35 Inter,system-ui,sans-serif}
.gr-scale i{height:.55rem;border-radius:.4rem;background:linear-gradient(to right,var(--ac) var(--amount),var(--line) var(--amount))}
.gr-still{scroll-margin-top:calc(var(--dk-header,65px) + 4.5rem)}
.gr-terms,.gr-roles{display:flex;flex-wrap:wrap;gap:.5rem;padding:1rem;background:var(--cream);border-top:1px solid var(--cream-b);align-items:stretch;justify-content:center}
.gr-terms>span,.gr-roles>span{display:grid;place-content:center;gap:.25rem;background:var(--card);border:1px solid var(--line);border-bottom:3px solid var(--term);border-radius:.55rem;padding:.6rem .5rem;min-width:0;font:600 1rem/1.3 Inter,system-ui,sans-serif;flex:1 1 5.5rem}
/* Wrap all four terms into two pairs when one row would make the words too small. */
.gr-terms{padding-inline:.625rem}
.gr-terms>span{color:var(--term);flex-basis:clamp(0px,(24rem - 100%)*100,calc(50% - .25rem));padding-inline:.25rem;display:flex;flex-direction:column;min-width:min-content;max-width:100%;overflow-wrap:break-word;hyphens:auto}
.gr-roles>b{flex:1 0 100%;padding:.45rem .75rem;border-radius:.6rem;background:var(--ink);color:var(--card);font:600 1.05rem/1.25 Inter,system-ui,sans-serif}
.gr-roles>span{display:block;align-content:center;flex:1 1 4.4rem;min-width:min-content;max-width:100%;overflow-wrap:break-word;hyphens:auto;color:var(--fg)}
.gr-ref-art .gr-roles>span{flex-basis:3rem}
.gr-roles small{display:block;color:var(--term);margin-bottom:.2rem}.gr-terms small{font-weight:500}
.gr-art{margin:0;background:var(--cream);border:1px solid var(--cream-b);border-radius:1.4rem;overflow:hidden;box-shadow:var(--shadow)}
.gr-art svg{display:block;width:100%;height:auto}
.gr-art figcaption{display:flex;align-items:center;gap:.6rem;justify-content:center;padding:.75rem 1rem .9rem;font-family:Newsreader,serif;font-size:1.3rem;text-align:center;flex-wrap:wrap}
.gr-say{border:1px solid var(--line);background:var(--card);color:var(--mut);width:34px;height:34px;border-radius:50%;display:inline-grid;place-items:center;flex:0 0 auto;vertical-align:middle}
.gr-say:hover{color:var(--ac);border-color:var(--ac)}
.gr-prog{display:flex;align-items:center;gap:.7rem;font-size:.86rem;color:var(--mut)}
.gr-prog svg{flex:0 0 auto}
.gr-prog b{color:var(--fg)}
.gr-toc{position:sticky;top:58px;z-index:20;display:flex;gap:.35rem;overflow:auto;padding:.55rem 0;margin:0 0 .6rem;background:var(--bg);border-bottom:1px solid var(--line)}
.gr-toc a{white-space:nowrap;text-decoration:none;font-size:.82rem;font-weight:600;color:var(--mut);padding:.32rem .75rem;border-radius:999px;border:1px solid var(--line);background:var(--card);display:inline-flex;gap:.35rem;align-items:center}
.gr-toc a:hover{color:var(--fg)}
.gr-sec{scroll-margin-top:110px;margin:1.6rem 0 0}
.gr-sec>h2{cursor:pointer;display:flex;align-items:center;gap:.6rem;font-family:Fraunces,serif;font-weight:600;font-size:1.55rem;margin:0 0 .9rem}
.gr-sec>h2 .gr-sn{width:2rem;height:2rem;border-radius:.65rem;display:grid;place-items:center;background:var(--fg);color:var(--bg);font-family:Inter,sans-serif;font-size:.95rem;font-weight:700}
.gr-cream{background:var(--cream);border:1px solid var(--cream-b);border-radius:1.2rem;padding:1.15rem 1.2rem;margin:0 0 .9rem;color:var(--fg)}
.gr-cream h3{font-family:Fraunces,serif;font-weight:600;font-size:1.12rem;margin:0 0 .75rem;color:var(--cream-ink)}
.gr-q3{display:grid;grid-template-columns:repeat(3,1fr);gap:.65rem}
.gr-qc{background:var(--card);border-radius:1rem;padding:.85rem .9rem;border-top:4px solid var(--c);box-shadow:var(--shadow)}
.gr-qc.n{--c:var(--nom);--cs:var(--nom-s)}.gr-qc.d{--c:var(--dat);--cs:var(--dat-s)}.gr-qc.a{--c:var(--akk);--cs:var(--akk-s)}
.gr-qi{width:2.2rem;height:2.2rem;border-radius:.7rem;display:grid;place-items:center;background:var(--cs);color:var(--c);font-size:1.1rem;float:right}
.gr-qq{display:block;font-family:Fraunces,serif;font-size:1.6rem;line-height:1.1;color:var(--c)}
.gr-qk{font-size:.72rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--c)}
.gr-qc p{margin:.45rem 0 0;font-size:.9rem}.gr-qc .gr-qex{font-family:Newsreader,serif;font-size:1.05rem;color:var(--mut)}
.gr-slots{display:flex;flex-wrap:wrap;gap:.45rem;align-items:flex-start;margin:0 0 .9rem}
.gr-slot{display:flex;flex-direction:column;align-items:center;gap:.3rem}
.gr-slot>span{font-family:Newsreader,serif;font-size:1.2rem;padding:.4rem .75rem;border-radius:.7rem;background:var(--card);border:1.5px solid var(--line);white-space:nowrap}
.gr-slot small{font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}
.gr-slot.n>span{border-color:var(--nom);background:var(--nom-s);color:var(--nom)}.gr-slot.n small{color:var(--nom)}
.gr-slot.d>span{border-color:var(--dat);background:var(--dat-s);color:var(--dat)}.gr-slot.d small{color:var(--dat)}
.gr-slot.a>span{border-color:var(--akk);background:var(--akk-s);color:var(--akk)}.gr-slot.a small{color:var(--akk)}
.gr-slot.v>span{background:var(--fg);color:var(--bg);border-color:var(--fg);font-weight:600}
.gr-pair{display:flex;flex-direction:column;align-items:stretch}
.gr-pair>.gr-pairin{display:flex;gap:.45rem}
.gr-pair>.gr-give{display:flex;align-items:center;justify-content:center;gap:.3rem;font-size:.74rem;color:var(--mut);margin-top:.15rem}
.gr-pair>.gr-give svg{width:7.5rem;height:1.4rem}
.gr-cream .gr-foot{font-size:.9rem;margin:.2rem 0 0;color:var(--cream-ink)}
.gr-tsw{display:flex;gap:.3rem;margin:0 0 .7rem;flex-wrap:wrap}
.gr-tbl{width:100%;border-collapse:separate;border-spacing:0;background:var(--card);border-radius:.9rem;overflow:hidden;border:1px solid var(--cream-b);font-size:.95rem}
.gr-tbl th,.gr-tbl td{padding:.5rem .6rem;text-align:left;border-bottom:1px solid var(--line2)}
.gr-tbl thead th{font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:700;background:var(--panel)}
.gr-tbl tbody th{font-size:.8rem;font-weight:700;white-space:nowrap}
.gr-tbl tr:last-child td,.gr-tbl tr:last-child th{border-bottom:0}
.gr-tbl tr.n th{color:var(--nom)}.gr-tbl tr.a th{color:var(--akk)}.gr-tbl tr.d th{color:var(--dat)}
.gr-tbl td{font-family:Newsreader,serif;font-size:1.08rem}
.gr-tbl td .art{font-weight:600}
.gr-tbl .ls{display:none}
@media(max-width:560px){.gr-tbl .lf{display:none}.gr-tbl .ls{display:inline}.gr-tbl:not(.gr-grid) td{font-size:.9rem;padding:.4rem .2rem;line-height:1.25}.gr-tbl:not(.gr-grid) th{padding:.4rem .3rem}.gr-tbl:not(.gr-grid) thead th{font-size:.6rem;letter-spacing:.02em}}
.gr-tbl tr.a td .art.chg{color:var(--akk);background:var(--akk-s);border-radius:.3em;padding:0 .2em}
.gr-tbl tr.d td .art.chg{color:var(--dat);background:var(--dat-s);border-radius:.3em;padding:0 .2em}
.plusn{color:var(--dat);text-decoration:underline;text-underline-offset:3px}
.gr-tblw{overflow-x:auto}
.row.gr-top{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}.row.gr-top>a{flex:0 0 auto;width:auto}.gr-hl{display:inline-flex;align-items:center;gap:.35rem;margin-left:auto;color:var(--mut);font-size:.85rem}
.gr-hl select{font:inherit;color:var(--fg);background:var(--card);border:1px solid var(--line);border-radius:.6rem;padding:.3rem .5rem;max-width:11rem}
.gr-tt{margin:.15rem 0 0;color:var(--mut);font-size:1rem}
.gr-merk{display:flex;gap:.8rem;align-items:center;background:var(--fg);color:var(--bg);border-radius:1.1rem;padding:1rem 1.15rem;margin:0 0 .9rem}
.gr-merk .ico{font-size:1.4rem;color:var(--sun)}
.gr-merk p{margin:0;font-family:Newsreader,serif;font-size:1.25rem}
.gr-merk small{display:block;font-family:Inter,sans-serif;font-size:.7rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.65}
.gr-merk .cs.n,.gr-merk .cs.d,.gr-merk .cs.a{background:transparent}
.gr-mach .gr-msw{display:flex;gap:.5rem;flex-wrap:wrap;margin:0 0 1rem}
.gr-tg{display:inline-flex;align-items:center;gap:.5rem;border:1.5px solid var(--line);background:var(--card);color:var(--fg);border-radius:999px;padding:.35rem .4rem .35rem .8rem;font-size:.86rem;font-weight:600}
.gr-tg i.k{width:2.1rem;height:1.2rem;border-radius:999px;background:var(--line);position:relative;transition:background .2s}
.gr-tg i.k::after{content:'';position:absolute;left:.15rem;top:.15rem;width:.9rem;height:.9rem;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 2px rgba(0,0,0,.25)}
.gr-tg.on.d i.k{background:var(--dat)}.gr-tg.on.a i.k{background:var(--akk)}
.gr-tg.on i.k::after{transform:translateX(.9rem)}
.gr-msent{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;font-family:Newsreader,serif;font-size:1.5rem;min-height:3.2rem;padding:.6rem .2rem}
.gr-msent .w{display:inline-block;padding:.15rem .55rem;border-radius:.6rem;transition:transform .45s cubic-bezier(.3,1.4,.5,1),background .3s}
.gr-msent .w.d{background:var(--dat-s);color:var(--dat);box-shadow:inset 0 -2px 0 var(--dat)}
.gr-msent .w.a{background:var(--akk-s);color:var(--akk);box-shadow:inset 0 -2px 0 var(--akk)}
.gr-mrule{display:flex;gap:.5rem;align-items:flex-start;font-size:.95rem;background:var(--card);border-radius:.8rem;padding:.6rem .8rem;margin:.2rem 0 0;color:var(--fg)}
.gr-mrule .lic{color:var(--ac);margin-top:.15rem}
.gr-verbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.5rem}
.gr-verb{background:var(--card);border-radius:.85rem;padding:.6rem .75rem;border:1px solid var(--cream-b)}
.gr-verb b{display:block;font-size:.98rem}
.gr-verb span.ex{font-family:Newsreader,serif;font-size:1rem;color:var(--mut)}
.gr-pat{font-family:Newsreader,serif;font-style:italic;color:var(--cream-ink);margin:-.4rem 0 .7rem}
.gr-note{display:flex;gap:.7rem;border-left:4px solid var(--warn);background:color-mix(in srgb,var(--warn) 9%,var(--card));border-radius:.4rem .9rem .9rem .4rem;padding:.8rem 1rem;margin:0 0 .9rem}
.gr-note .lic{color:var(--warn);font-size:1.2rem;margin-top:.1rem}
.gr-note p{margin:0}.gr-note b.t{display:block;margin-bottom:.15rem}
.gr-exs{list-style:none;margin:0;padding:0;display:grid;gap:.45rem}
.gr-exs li{display:flex;gap:.7rem;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:.9rem;padding:.55rem .7rem}
.gr-exs .s{font-family:Newsreader,serif;font-size:1.22rem;flex:1;line-height:1.5}
.gr-legend{display:flex;gap:.9rem;flex-wrap:wrap;font-size:.8rem;color:var(--mut);margin:0 0 .7rem}
.gr-legend span::before{content:'';display:inline-block;width:.7rem;height:.7rem;border-radius:.2rem;margin-right:.35rem;vertical-align:-.05rem;background:var(--c)}
.gr-legend .n{--c:var(--nom)}.gr-legend .d{--c:var(--dat)}.gr-legend .a{--c:var(--akk)}
.gr-tip{font-size:.82rem;color:var(--faint);margin:.5rem 0 0;display:flex;gap:.35rem;align-items:center}
/* exercises */
.gr-ue{background:var(--card);border:1px solid var(--line);border-radius:1.2rem;box-shadow:var(--shadow);padding:1.1rem 1.15rem;margin:0 0 1rem}
.gr-ueh{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}
.gr-uen{font-size:.7rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ac);background:var(--ac-salt);padding:.18rem .5rem;border-radius:999px}
.gr-ueh h3{margin:0;font-family:Fraunces,serif;font-weight:600;font-size:1.2rem}
.gr-ueb{margin-left:auto;font-size:.76rem;font-weight:700;padding:.2rem .55rem;border-radius:999px;display:inline-flex;gap:.3rem;align-items:center}
.gr-ueb.pass{background:color-mix(in srgb,var(--ok) 15%,var(--card));color:var(--ok)}
.gr-ueb.fail{background:color-mix(in srgb,var(--warn) 15%,var(--card));color:var(--warn)}
.gr-ueb.free{background:var(--line2);color:var(--mut)}
.gr-uei{color:var(--mut);font-size:.9rem;margin:.45rem 0 .8rem}
.gr-see{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;font-size:.88rem;margin:-.35rem 0 .8rem;color:var(--mut)}.gr-see a{display:inline-flex;align-items:center;gap:.3rem;color:var(--ink);font-weight:600;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:.2rem .65rem;background:var(--card,transparent)}.gr-see a:hover{border-color:var(--mut)}.gr-see svg{width:15px;height:15px}
.gr-it{display:flex;gap:.6rem;align-items:flex-start;padding:.6rem 0;border-top:1px dashed var(--line)}
.gr-it:first-child{border-top:0}
.gr-in{flex:0 0 1.6rem;height:1.6rem;border-radius:50%;display:grid;place-items:center;font-size:.75rem;font-weight:700;color:var(--mut);background:var(--line2);margin-top:.2rem;transition:.2s}
.gr-it.ok .gr-in{background:var(--ok);color:#fff}.gr-it.no .gr-in{background:var(--bad);color:#fff}
.gr-ib{flex:1;min-width:0;font-family:Newsreader,serif;font-size:1.2rem;line-height:1.85}
.gr-sol{font-family:Inter,sans-serif;font-size:.84rem;color:var(--ok);margin-top:.2rem;line-height:1.4}
.gr-sol.bad{color:var(--bad)}
.gr-tag{font:inherit;border:1.5px dashed var(--faint);background:transparent;color:var(--fg);border-radius:.5rem;padding:0 .35rem;line-height:1.5;position:relative;transition:background .15s,border-color .15s}
.gr-tag[data-st="n"]{border:1.5px solid var(--nom);background:var(--nom-s);color:var(--nom)}
.gr-tag[data-st="d"]{border:1.5px solid var(--dat);background:var(--dat-s);color:var(--dat)}
.gr-tag[data-st="a"]{border:1.5px solid var(--akk);background:var(--akk-s);color:var(--akk)}
.gr-tag[data-st]:not([data-st=""])::after{content:attr(data-lb);position:absolute;left:50%;top:-.95rem;transform:translateX(-50%);font:700 .58rem Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}
.gr-gap{display:inline-flex;flex-wrap:wrap;gap:.2rem;vertical-align:middle;margin:0 .1rem;max-width:100%}
.gr-gap button{max-width:100%;white-space:normal;text-align:left;overflow-wrap:anywhere}
.gr-gap button{font:inherit;font-size:1rem;border:1.5px solid var(--line);background:var(--panel);color:var(--fg);border-radius:.5rem;padding:0 .45rem;line-height:1.55}
.gr-gap button.sel{border-color:var(--ac);background:var(--ac);color:#fff}
.gr-gap button.right{border-color:var(--ok);background:var(--ok);color:#fff}
.gr-gap button.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card));color:var(--bad);text-decoration:line-through}
.gr-line{min-height:2.6rem;display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;border-bottom:2px solid var(--line);padding:.2rem 0 .35rem;margin-bottom:.45rem}
.gr-line:empty::before{content:'Tippe die Teile unten an …';font:italic .9rem Inter,sans-serif;color:var(--faint)}
.gr-pool{display:flex;flex-wrap:wrap;gap:.35rem}
.gr-tile{font:inherit;font-size:1.05rem;border:1.5px solid var(--line);background:var(--panel);color:var(--fg);border-radius:.6rem;padding:.12rem .6rem;box-shadow:0 2px 0 var(--line)}
.gr-tile:active{transform:translateY(1px);box-shadow:none}
.gr-line .gr-tile{background:var(--ac-salt);border-color:color-mix(in srgb,var(--ac) 40%,var(--line))}
.gr-end{font-size:1.2rem}
.gr-q{font-size:1.05rem;color:var(--mut);margin-bottom:.25rem}
.gr-q mark{background:var(--ac-salt);color:var(--ac);border-radius:.3em;padding:0 .2em}
.gr-tl{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap}
.gr-tl input,.gr-free textarea{font:inherit;font-size:1.1rem;flex:1 1 10rem;min-width:0;border:1.5px solid var(--line);background:var(--panel);color:var(--fg);border-radius:.6rem;padding:.25rem .6rem}
.gr-tl input:focus,.gr-free textarea:focus{outline:none;border-color:var(--ac);box-shadow:0 0 0 3px var(--ac-salt)}
.gr-free textarea{width:100%;resize:vertical;min-height:2.8rem;font-family:Newsreader,serif}
.gr-fb{font-family:Inter,sans-serif;font-size:.86rem;margin-top:.35rem;line-height:1.45}
.gr-fb .e{display:block;color:var(--bad)}.gr-fb .h{display:block;color:var(--warn)}.gr-fb .k{display:block;color:var(--ok)}
.gr-uef{display:flex;gap:.45rem;align-items:center;flex-wrap:wrap;margin-top:.8rem;padding-top:.8rem;border-top:1px solid var(--line)}
.gr-res{font-size:.9rem;font-weight:600;margin-left:auto}
.gr-res.pass{color:var(--ok)}.gr-res.fail{color:var(--warn)}
.gr-btn[disabled]{opacity:.45;cursor:not-allowed}
.gr-burst{position:fixed;pointer-events:none;z-index:90;font-size:1.3rem;animation:grb 1s ease-out forwards}
@keyframes grb{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
@keyframes grshake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.gr-it.no .gr-ib{animation:grshake .3s}
/* speaking cards */
.gr-spk{display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:.65rem}
.gr-sc{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:.9rem;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:.6rem}
.gr-scp{display:flex;align-items:center;gap:.35rem;flex-wrap:wrap;font-size:.86rem}
.gr-scp span{display:inline-flex;align-items:center;gap:.3rem;padding:.25rem .55rem;border-radius:999px;font-weight:600}
.gr-scp .n{background:var(--nom-s);color:var(--nom)}.gr-scp .d{background:var(--dat-s);color:var(--dat)}.gr-scp .a{background:var(--akk-s);color:var(--akk)}
.gr-scp .arr{color:var(--faint);padding:0}
.gr-scs{font-family:Newsreader,serif;font-size:1.15rem;min-height:1.6rem}
.gr-scs.hid{color:var(--faint);font-style:italic;font-size:.95rem;font-family:Inter,sans-serif}
.gr-sc .row{gap:.35rem}
/* word popover */
.gr-pop{position:absolute;z-index:70;width:min(20rem,calc(100vw - 2rem));background:var(--card);border:1px solid var(--line);border-radius:1rem;box-shadow:0 18px 40px -12px rgba(0,0,0,.35);padding:.85rem .95rem;font-size:.9rem}
.gr-pop .hw{font-family:Fraunces,serif;font-weight:700;font-size:1.25rem;display:flex;align-items:center;gap:.5rem}
.gr-pop .ps{font-size:.72rem;color:var(--faint);font-weight:600;text-transform:uppercase;letter-spacing:.05em}
.gr-pop p{margin:.35rem 0 .6rem;color:var(--mut)}
.focused-lesson{max-width:740px;margin:0 auto}.focused-lesson>.gr-eyebrow{margin:2rem 0 .5rem}
.focused-lesson>.gr-prog{margin:.8rem 0 1rem}.focus-hint{border-radius:1rem;background:var(--card);padding:1rem 1.2rem;margin:1rem 0}
.focus-hint summary{font-weight:600;cursor:pointer;color:var(--ac)}.focus-nav{margin-top:1rem}
/* progress page */
.gr-ptab{width:100%;border-collapse:collapse;font-size:.9rem;background:var(--card);border-radius:1rem;overflow:hidden;border:1px solid var(--line)}
.gr-ptab th,.gr-ptab td{padding:.55rem .7rem;border-bottom:1px solid var(--line2);text-align:left}
.gr-ptab thead th{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);background:var(--panel)}
.gr-popen{margin-top:.8rem}.gr-popen>summary{display:flex;align-items:center;gap:.6rem;min-height:48px;padding:.5rem .8rem;border:1px solid var(--line);border-radius:1rem;background:var(--card);font-weight:600;cursor:pointer}.gr-popen .gr-ptab{margin-top:.4rem}.gr-popen td+td{text-align:right;white-space:nowrap}
.gr-ph td{background:var(--panel);font-size:.86rem}.gr-ph a{text-decoration:none}
.gr-bar{height:.45rem;border-radius:999px;background:var(--line2);overflow:hidden;min-width:4rem}
.gr-bar i{display:block;height:100%;border-radius:999px;background:var(--ok)}
.gr-bar i.f{background:var(--warn)}
@media(max-width:760px){.gr-hero{grid-template-columns:1fr}.gr-hero .gr-art{order:-1}.gr-top{grid-template-columns:1fr;padding:1.3rem}.gr-topart{max-width:20rem;margin:0 auto;order:-1}}
@media(max-width:640px){.gr-q3{grid-template-columns:1fr}.gr-qc{display:grid;grid-template-columns:auto 1fr;column-gap:.8rem}.gr-qc .gr-qi{float:none;grid-row:span 2}
  .gr-hero h1{font-size:1.8rem}.gr-top h1{font-size:2rem}.gr-feat .th{flex-basis:6.5rem}.gr-toc{top:58px}
  .gr-slot>span{font-size:1.05rem;padding:.3rem .55rem}.gr-msent{font-size:1.25rem}.gr-ib{font-size:1.1rem}.gr-tbl{font-size:.85rem}.gr-tbl td{font-size:.98rem;padding:.45rem .4rem}
  .gr-ptab .hide-s{display:none}}
/* verbs, endings, bracket */
.cs.e{color:var(--ac);background:var(--ac-salt);box-shadow:inset 0 -2px 0 var(--ac);padding:0 .08em;border-radius:.25em}
.cs.v{background:var(--fg);color:var(--bg);box-shadow:none;padding:0 .3em}
.cs.t{background:transparent;color:var(--fg);box-shadow:none;outline:1.5px dashed var(--fg);outline-offset:-1px;padding:0 .3em}
.gr-merk .cs.v{background:var(--bg);color:var(--fg)}.gr-merk .cs.t{color:var(--bg);outline-color:var(--bg)}
.gr-slot.vt>span{background:transparent;border:2px dashed var(--fg);font-weight:600}
.gr-slot.q>span{border-color:var(--ac);background:var(--ac-salt);color:var(--ac)}.gr-slot.q small{color:var(--ac)}
.gr-slot small:empty::before{content:'\\00a0'}
.gr-cards2{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--min,13rem),1fr));gap:.6rem}
.gr-c2{background:var(--card);border-radius:1rem;padding:.8rem .9rem;border:1px solid var(--cream-b);border-top:4px solid var(--c,var(--ac))}
.gr-c2 .tt{font-family:Fraunces,serif;font-weight:700;font-size:1.35rem;color:var(--c,var(--fg));line-height:1.15;display:flex;gap:.45rem;align-items:center}
.gr-c2 .tt .lic{font-size:1.05rem}
.gr-c2 .s{font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);display:block;margin:.1rem 0 .35rem}
.gr-c2 p{margin:.3rem 0 0;font-size:.92rem}.gr-c2 .ex{font-family:Newsreader,serif;font-size:1.05rem;color:var(--mut)}
.gr-c2 .ws{display:flex;flex-wrap:wrap;gap:.25rem .35rem;margin-top:.35rem;font-family:Newsreader,serif;font-size:1.05rem}
.gr-c2 .ws span.gw{background:var(--panel);border:1px solid var(--line);border-radius:.4rem;padding:0 .35rem}
.k-n{--c:var(--nom)}.k-d{--c:var(--dat)}.k-a{--c:var(--akk)}.k-ac{--c:var(--ac)}.k-ok{--c:var(--ok)}.k-w{--c:var(--warn)}.k-b{--c:var(--bad)}.k-f{--c:var(--fg)}
.gr-grid td{font-family:Newsreader,serif;font-size:1.06rem}.gr-grid td.l,.gr-grid th.l{font-family:Inter,sans-serif;font-size:.86rem;font-weight:600;color:var(--mut)}
.gr-grid td.l{white-space:nowrap}
.gr-grid tr.hl td{background:color-mix(in srgb,var(--ac) 7%,var(--card))}
.gr-conj .gr-cv{display:flex;flex-wrap:wrap;gap:.3rem;margin:0 0 .75rem}
.gr-conj .gr-cv .gr-chip{font-family:Newsreader,serif;font-size:1rem;padding:.25rem .75rem}
.gr-conjt{display:grid;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(3,auto);grid-auto-flow:column;gap:.4rem}
@media(max-width:560px){.gr-conjt{grid-template-columns:1fr;grid-template-rows:none;grid-auto-flow:row}.gr-conjt b{width:4.6rem}}
.gr-conjt div{background:var(--card);border-radius:.75rem;padding:.5rem .75rem;display:flex;align-items:baseline;gap:.6rem;border:1px solid var(--cream-b);animation:grin .35s both}
.gr-conjt b{font-family:Inter,sans-serif;font-size:.8rem;color:var(--mut);width:5.2rem;flex:0 0 auto;font-weight:600}
.gr-conjt span{font-family:Newsreader,serif;font-size:1.3rem}
.gr-conjt .gr-say{margin-left:auto;align-self:center;width:28px;height:28px}
.gr-conjt .end{color:var(--ac);font-weight:600;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
@keyframes grin{from{opacity:0;transform:translateY(4px)}}
.gr-cnote{font-size:.88rem;color:var(--cream-ink);margin:.6rem 0 0;min-height:1.3em}
.gr-fill{font:inherit;font-size:1.05rem;width:calc(var(--n,4)*.68em + 1.4em);min-width:3.2em;max-width:100%;border:none;border-bottom:2px solid var(--ac);background:var(--ac-salt);color:var(--fg);border-radius:.35rem .35rem 0 0;padding:0 .3em;text-align:center}
.gr-fill:focus{outline:none;background:color-mix(in srgb,var(--ac) 22%,var(--card))}
.gr-fill.right{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,var(--card));color:var(--ok);font-weight:600}
.gr-fill.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--card));color:var(--bad)}
.gr-hint{font-family:Inter,sans-serif;font-size:.78rem;font-weight:600;color:var(--mut);background:var(--line2);border-radius:.35rem;padding:.05rem .4rem;margin-right:.25rem;vertical-align:.15em}
.gr-scp .x{background:var(--line2);color:var(--fg)}.gr-scp .b{background:color-mix(in srgb,var(--bad) 13%,var(--card));color:var(--bad)}.gr-scp .ok{background:color-mix(in srgb,var(--ok) 13%,var(--card));color:var(--ok)}.gr-scp .v{background:var(--fg);color:var(--bg)}.gr-scp .e{background:var(--ac-salt);color:var(--ac)}
.gr-refq{width:100%;border:1.5px solid var(--cream-b);background:var(--card);color:var(--fg);border-radius:999px;padding:.5rem 1rem;font:inherit;margin:0 0 .6rem}
.gr-refw{max-height:28rem;overflow:auto;border-radius:.9rem}
.gr-ref thead th{position:sticky;top:0;z-index:1}
.gr-ref0{font-weight:600}
.gr-play{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;background:var(--ac-salt);border-radius:1rem;padding:.7rem .9rem;margin:0 0 1rem;font-size:.9rem;font-weight:600}
.gr-play>span{display:inline-flex;gap:.4rem;align-items:center;margin-right:auto}
.gr-scs .alt{display:block;font-size:1rem;color:var(--mut);margin-top:.2rem}

/* Wortschatz */
.vk-feat .th{background:var(--cream)}
.vk-n{font-family:Inter,sans-serif;font-size:.8rem;color:var(--mut);font-weight:600;margin-left:.3rem}
.vk-practice-fold{margin:1rem 0;border:1px solid var(--line);border-radius:.7rem;padding:.6rem .85rem;min-width:0}
.vk-practice-fold>summary{cursor:pointer;font-size:.9rem;font-weight:600}
.vk-practice-fold[open]>summary{margin-bottom:.6rem}
.vk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.6rem,1fr));gap:.7rem}
.vk-card{display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:.12rem;padding:.55rem .6rem .65rem;border:1px solid var(--line);border-radius:1rem;background:var(--card);color:var(--fg);cursor:pointer;font:inherit;position:relative;transition:transform .15s,box-shadow .15s}
.vk-card:hover{transform:translateY(-2px);box-shadow:var(--shadow)}
.vk-card::before{content:"";position:absolute;left:.6rem;right:.6rem;top:0;height:3px;border-radius:0 0 3px 3px;background:var(--faint)}
.vk-card.der::before{background:var(--der)}.vk-card.die::before{background:var(--die)}.vk-card.das::before{background:var(--das)}
.vk-pic{display:block;aspect-ratio:4/3;border-radius:.7rem;background:var(--cream);overflow:hidden;margin-bottom:.35rem}
.vk-b2 #vk-practice{scroll-margin-top:var(--vocab-offset)!important;margin-top:.6rem}
.vk-b2 .vk-wt,.vk-b2 .gr-ib,.vk-b2 .gr-scp,.vk-b2 .gr-mopts,.vk-b2 .gr-gap button,.vk-b2 .gr-hero,.vk-b2 .vk-wg{overflow-wrap:anywhere;min-width:0}
.vk-b2 .gr-gap button,.vk-b2 .vk-markbar button,.vk-b2 .vk-selbar button{max-width:100%;white-space:normal}
.vk-qpic img{display:block;width:100%;height:100%;object-fit:cover}
.vk-pic svg,.vk-shp svg,.vk-qpic svg{display:block;width:100%;height:100%}
.vk-w{font-family:Fraunces,serif;font-weight:600;font-size:1.08rem;line-height:1.2}
.vk-ar{font-family:Inter,sans-serif;font-size:.82rem;font-weight:700}
.der .vk-ar{color:var(--der)}.die .vk-ar{color:var(--die)}.das .vk-ar{color:var(--das)}
.vk-pl{font-size:.76rem;color:var(--mut)}.vk-en{font-size:.82rem;color:var(--fg);opacity:.8;font-style:italic}
.vk-legend{display:flex;gap:.9rem;flex-wrap:wrap;margin:.8rem 0 0;font-size:.78rem;color:var(--mut)}
.vk-legend span::before{content:"";display:inline-block;width:.9rem;height:3px;border-radius:2px;margin-right:.3rem;vertical-align:middle;background:var(--faint)}
.vk-legend .der::before{background:var(--der)}.vk-legend .die::before{background:var(--die)}.vk-legend .das::before{background:var(--das)}
.vk-fil{margin:0 0 .8rem}
.vk-src{font-size:.75rem;color:var(--mut);margin:1.6rem 0 0;line-height:1.5}.vk-src a{color:inherit}
.vk-qpic{display:inline-block;width:5.4rem;height:4rem;border-radius:.6rem;background:var(--cream);overflow:hidden;vertical-align:middle;margin:0 .6rem .3rem 0}
.vk-dlg{display:flex;flex-direction:column;gap:.5rem}
.vk-ln{display:flex;align-items:center;gap:.5rem}.vk-ln.r{flex-direction:row-reverse}
.vk-who{flex:0 0 auto;width:2.1rem;height:2.1rem;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:.8rem;background:var(--akk-s);color:var(--akk)}
.vk-ln.r .vk-who{background:var(--dat-s);color:var(--dat)}
.vk-bub{background:var(--card);border:1px solid var(--line);border-radius:1rem;padding:.45rem .75rem;font-size:.98rem;max-width:75%}
.vk-tree{display:block;width:100%;max-width:560px;margin:0 auto}
.vk-cap{min-height:1.6em;margin:.4rem 0 0;font-family:Newsreader,serif;font-size:1.12rem;color:var(--cream-ink);text-align:center}
.vk-tree [data-cap]{cursor:pointer}.vk-tree [data-cap] .ring{opacity:0;transition:opacity .2s}.vk-tree [data-cap].on .ring,.vk-tree [data-cap]:hover .ring{opacity:1}
.vk-sh{max-height:min(84vh,46rem);overflow:auto;margin:-.2rem -.5rem -.2rem -.2rem;padding:.2rem .5rem .2rem .2rem}
.vk-shh{display:flex;gap:.9rem;align-items:center}
.vk-shp{flex:0 0 6.6rem;height:5rem;border-radius:.8rem;background:var(--cream);overflow:hidden}
.vk-sht{min-width:0}
.vk-shw{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap;font-family:Fraunces,serif;font-size:1.65rem;line-height:1.15}
.vk-shw .vk-ar{font-size:1rem}.vk-shw .gr-say{width:32px;height:32px}
.vk-shw.der b{color:var(--der)}.vk-shw.die b{color:var(--die)}.vk-shw.das b{color:var(--das)}
.gr-say.on{color:var(--ac);border-color:var(--ac);box-shadow:0 0 0 3px var(--ac-salt)}
.vk-meta{font-size:.8rem;color:var(--mut);margin-top:.15rem}.vk-meta .ipa{font-family:ui-monospace,Menlo,monospace}
.vk-fm{font-size:.88rem;margin-top:.25rem}.vk-fm small{color:var(--mut)}
.vk-tr{display:flex;gap:.6rem;align-items:baseline;background:var(--ac-salt);border-radius:.8rem;padding:.6rem .8rem;margin:.9rem 0 .7rem;font-size:1.02rem}
.vk-tr .lab{font-size:.68rem;font-weight:800;letter-spacing:.06em;color:var(--ac)}.vk-tr i{color:var(--faint);font-style:normal;margin:0 .4rem}
.vk-conj{display:flex;gap:1rem;flex-wrap:wrap;margin:0 0 .7rem;font-size:.9rem}
.vk-conj table{border-collapse:collapse}.vk-conj td{padding:.12rem .7rem .12rem 0}.vk-conj td:first-child{color:var(--mut)}
.vk-tense p{margin:0 0 .45rem}.vk-tense small{display:block;font-size:.7rem;color:var(--mut);text-transform:uppercase;letter-spacing:.05em}
.vk-note{display:flex;gap:.5rem;align-items:flex-start;background:var(--cream);border:1px solid var(--cream-b);border-radius:.8rem;padding:.55rem .75rem;font-size:.9rem;margin:0 0 .6rem;color:var(--cream-ink)}
.vk-note svg{flex:0 0 auto;margin-top:.15rem;color:var(--nom)}
.vk-h4{font-size:.72rem;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);margin:.8rem 0 .4rem}
.vk-exs{border:1px solid var(--line);border-radius:.8rem;overflow:hidden}
.vk-exr{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--line)}.vk-exr:first-child{border-top:0}
.vk-exr>div{padding:.5rem .7rem;font-size:.93rem;line-height:1.4}
.vk-exr .de{display:flex;gap:.4rem;align-items:flex-start;justify-content:space-between;font-family:Newsreader,serif;font-size:1.04rem}
.vk-exr .en{background:var(--line2);color:var(--fg)}
.vk-exr mark{background:none;color:var(--ac);font-weight:700}
.vk-exr .gr-say.sm{width:26px;height:26px}
.vk-tl{font-size:.68rem;color:var(--faint);text-decoration:none;margin-left:.2rem}.vk-tl:hover{color:var(--ac)}
.vk-shf{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;margin:.9rem 0 .3rem}.vk-shf .spacer{flex:1}
.vk-cred{font-size:.7rem;color:var(--faint);margin:.3rem 0 0}.vk-cred a{color:inherit}
@media(max-width:520px){.vk-exr{grid-template-columns:1fr}.vk-exr .en{padding-top:.25rem}.vk-grid{grid-template-columns:repeat(2,1fr);gap:.5rem}.vk-w{font-size:.98rem}}

.gr-round-nav{display:flex;align-items:end;gap:.6rem;flex-wrap:wrap;margin:1.5rem 0}.gr-round-nav label{display:grid;gap:.4rem;flex:1;min-width:0}.gr-round-nav select{width:100%;padding:.75rem;border:1px solid var(--line);border-radius:.8rem;color:var(--fg);background:var(--card);font:inherit}.gr-round-nav [data-round-status]{flex-basis:100%;font-size:.85rem;color:var(--mut)}.gr-ue[hidden]{display:none}
.gr-select{border:0;padding:0;margin:0;min-width:0}.gr-select legend{margin-bottom:.75rem;line-height:1.65}.gr-select label{display:inline-flex;align-items:center;gap:.5rem;margin:0 .5rem .5rem 0;border:1px solid var(--line);border-radius:.8rem;padding:.65rem .85rem;cursor:pointer;max-width:100%;overflow-wrap:anywhere}.gr-select label:has(:checked){border-color:var(--ac);background:var(--ac-salt)}.gr-select input{width:1.1rem;min-width:1.1rem;height:1.1rem;accent-color:var(--ac);margin:0}.gr-select input:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
.gr-tl:has(textarea){display:block}.gr-tl textarea{width:100%;resize:vertical;padding:.9rem;border:1px solid var(--line);border-radius:.8rem;font:inherit;line-height:1.7;background:var(--card);color:var(--fg)}.gr-tl textarea:focus{outline:2px solid var(--ac);outline-offset:2px}.gr-scene-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem}.gr-scene{margin:0;border:1px solid var(--line);border-radius:1rem;overflow:hidden;background:var(--card)}.gr-scene svg{width:100%;height:auto;display:block}.gr-it .gr-scene{max-width:26rem;margin:0 0 .9rem}.gr-scene figcaption{padding:.9rem}.gr-scene figcaption p{margin:.45rem 0;line-height:1.65}.gr-concept{margin:1.3rem 0}.gr-concept>figure{margin:0 auto -.4rem;width:min(100%,24rem);border-radius:1rem;overflow:hidden}.gr-concept>figure svg{width:100%;display:block;height:auto}
/* contents list (Grammatik and Wortschatz) */
.gr-tocbar{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;margin:0 0 .7rem}.gr-tocbar b{font-family:Fraunces,serif;font-size:1.2rem}.gr-tocbar .spacer{flex:1}
.gr-acc{border:1px solid var(--line);background:var(--card);border-radius:1rem;margin:0 0 .6rem;overflow:hidden}
.gr-acc>summary{list-style:none;display:flex;align-items:center;gap:.65rem;padding:.75rem .9rem;cursor:pointer;user-select:none}
.gr-acc>summary::-webkit-details-marker{display:none}
.gr-acc>summary .badge{width:2.1rem;height:2.1rem;border-radius:.7rem;display:grid;place-items:center;flex:0 0 auto;background:hsl(var(--h) 70% 94%);color:hsl(var(--h) 55% 42%)}
.gr-acc>summary .gr-gt{font-family:Fraunces,serif;font-weight:600;font-size:1.12rem}
.gr-acc>summary .gr-gl{display:flex;gap:.2rem}
.gr-acc>summary small{margin-left:auto;color:var(--faint);font-size:.78rem;white-space:nowrap}
.gr-acc>summary .chev{display:inline-flex;color:var(--mut);transition:transform .2s}
.gr-acc[open]>summary .chev{transform:rotate(180deg)}
.gr-acc[open]>summary{border-bottom:1px solid var(--line2)}
.gr-rows{padding:.45rem .55rem .6rem;display:grid;gap:.35rem}
.gr-row{position:relative;border-radius:.8rem}
.gr-row .gr-card{padding-right:3rem}
.gr-row .gr-card.ready{box-shadow:none;border-color:var(--line)}
.gr-row.open .gr-card{border-bottom-left-radius:0;border-bottom-right-radius:0;border-color:color-mix(in srgb,var(--ac) 40%,var(--line))}
.gr-exp{position:absolute;right:.45rem;top:.5rem;width:2.1rem;height:2.1rem;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--mut);display:grid;place-items:center;cursor:pointer;transition:transform .2s}
.gr-exp:hover{color:var(--ac);border-color:var(--ac)}.gr-row.open .gr-exp{transform:rotate(180deg)}
.gr-pp{font-size:.72rem;color:var(--ok);font-weight:700}
.gr-clbox{border:1px solid color-mix(in srgb,var(--ac) 40%,var(--line));border-top:0;border-radius:0 0 .8rem .8rem;background:var(--panel);padding:.35rem .5rem .5rem}
.gr-cl{columns:15rem;column-gap:.8rem}.gr-cl a{break-inside:avoid}
.gr-cl a{display:flex;align-items:center;gap:.45rem;padding:.35rem .45rem;border-radius:.5rem;text-decoration:none;color:var(--fg);font-size:.86rem}
.gr-cl a:hover{background:var(--ac-salt)}.gr-cl a svg{width:15px;height:15px;color:var(--mut);flex:0 0 auto}
.gr-cl .k{font-size:.7rem;font-weight:700;color:var(--ac);white-space:nowrap}.gr-cl .t{flex:1;min-width:0}
.gr-cl .ok{color:var(--ok);display:inline-flex}.gr-cl .ok svg{color:var(--ok)}.gr-cl .pc{font-size:.7rem;color:var(--mut)}
.gr-clw{margin:.4rem .5rem;color:var(--mut);font-size:.88rem}
/* folding inside a chapter */
.gr-sec>h2::after{content:"";width:.55rem;height:.55rem;border-right:2.5px solid var(--faint);border-bottom:2.5px solid var(--faint);transform:rotate(45deg);margin:-.3rem 0 0 .35rem;transition:transform .2s}
.gr-sec.closed>h2::after{transform:rotate(-45deg);margin-top:0}
.gr-sec.closed>*:not(h2){display:none!important}.gr-sec.closed{margin-bottom:.2rem}
.gr-secall{margin-left:auto;display:inline-flex;align-items:center;gap:.3rem;white-space:nowrap;font:inherit;font-size:.78rem;font-weight:600;color:var(--mut);background:none;border:1px dashed var(--line);border-radius:999px;padding:.3rem .7rem;cursor:pointer}
.gr-secall svg{width:14px;height:14px}
/* new exercise layouts */
.gr-items.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(10.5rem,1fr));gap:.6rem}
.gr-items.grid .gr-it{border:1px solid var(--line);border-radius:.9rem;padding:.55rem;background:var(--card);margin:0;min-width:0;overflow-wrap:anywhere}
.gr-items.grid .gr-fill{max-width:100%}
.gr-items.grid .gr-ib{display:flex;flex-direction:column;gap:.35rem}.gr-items.grid .vk-qpic{width:100%;height:auto;aspect-ratio:4/3;margin:0}
.gr-items.grid .gr-in{position:absolute;margin:.3rem}
.gr-items.cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:0 1.2rem}
.gr-items.flow{display:block;line-height:2.5;font-family:Newsreader,serif;font-size:1.12rem}
.gr-items.flow .gr-it{display:inline;padding:0;margin:0;border:0;background:none!important;box-shadow:none}
.gr-items.flow .gr-it::after{content:" "}.gr-items.flow .gr-in,.gr-items.flow .gr-sol{display:none!important}.gr-items.flow .gr-ib{display:inline}
.gr-gn{font-family:Inter,sans-serif;font-size:.68rem;color:var(--mut);margin:0 .25rem 0 .1rem}
.gr-bank{display:flex;flex-wrap:wrap;gap:.35rem;border:2px solid var(--cream-b);border-left-width:6px;border-right-width:6px;border-radius:.6rem;padding:.5rem .7rem;margin:0 0 .8rem;background:var(--cream)}
.gr-bank span{font-weight:600;font-size:.9rem;color:var(--cream-ink)}.gr-bank span:not(:last-child)::after{content:"·";margin-left:.35rem;color:var(--faint)}
.gr-bank span.done{text-decoration:line-through;opacity:.6}
.gr-frame{border:1px solid var(--line);border-radius:.9rem;background:var(--card);padding:.9rem 1rem;margin:0 0 .3rem;box-shadow:var(--shadow)}
.gr-frame.mail .gr-fh{display:flex;align-items:center;gap:.5rem;margin:-.9rem -1rem .7rem;padding:.55rem 1rem;border-bottom:1px solid var(--line);background:var(--panel);border-radius:.9rem .9rem 0 0;font-size:.85rem;color:var(--mut)}
.gr-frame.card{background:var(--cream);border-color:var(--cream-b);transform:rotate(-.6deg);max-width:34rem}
.gr-frame.card .gr-items.flow{font-style:italic}
.vk-more{display:flex;gap:.7rem;align-items:center;margin:-.3rem 0 1.2rem;border-radius:.7rem;overflow:hidden;background:var(--die-s)}
.vk-more span{align-self:stretch;display:flex;align-items:center;background:var(--die);color:#fff;font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:.45rem .7rem;white-space:nowrap}
.vk-more p{margin:0;padding:.45rem .7rem .45rem 0;font-size:.9rem}
.vk-qt{display:inline}
.vk-ue .gr-uen{font-family:Fraunces,serif;font-size:1.05rem;color:var(--ac);background:var(--ac-salt)}
.vk-box{border:2px solid var(--ac);border-radius:.6rem;padding:.55rem .8rem;margin:.7rem 0 0;background:var(--card)}
.vk-box p{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin:.1rem 0;font-family:Newsreader,serif;font-size:1.05rem}.vk-box b{font-weight:700}
.vk-box .gr-say{width:26px;height:26px}
.vk-info{display:flex;gap:0;margin:1rem 0 .8rem;border-top:2px solid var(--das);background:var(--card)}
.vk-info .lab,.vk-tip .lab{flex:0 0 auto;font-size:.68rem;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#fff;background:var(--das);padding:.3rem .6rem;align-self:flex-start}
.vk-info>div{padding:.5rem .8rem;flex:1;min-width:0;overflow-x:auto}
.vk-info table{border-collapse:collapse;font-size:.92rem}.vk-info td{padding:.2rem .7rem;border-right:1px solid var(--line)}.vk-info tr:first-child td{border-bottom:1px solid var(--line);font-weight:600}
.vk-ask{font-size:.95rem;color:var(--ac);margin:.6rem 0 .5rem}
.vk-tip{display:flex;flex-wrap:wrap;gap:.7rem;align-items:flex-start;border-top:2px solid var(--der);padding:.1rem 0 .9rem;margin:0 0 .8rem}
.vk-tip .lab{background:var(--der)}.vk-tip p{flex:1 1 18rem;margin:.25rem 0 0}
.vk-hand{flex:0 1 auto;font-family:Newsreader,serif;font-style:italic;font-size:1.05rem;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);padding:.45rem .8rem;border-radius:.4rem;transform:rotate(-1deg);color:var(--fg)}
@media(max-width:520px){.gr-acc>summary small{display:none}.gr-items.grid{grid-template-columns:repeat(2,1fr)}.gr-secall span{display:none}}

.vk-ico{display:grid;place-items:center;width:100%;height:100%;background:var(--line2);color:var(--faint)}
.vk-ico svg,.vk-ico .lic{width:44%;height:44%;font-size:2.2rem;stroke-width:1.6}
.vk-ico.der{background:var(--der-s);color:var(--der)}.vk-ico.die{background:var(--die-s);color:var(--die)}.vk-ico.das{background:var(--das-s);color:var(--das)}.vk-ico.x{background:var(--cream);color:var(--cream-ink)}
.vk-qpic .vk-ico svg{width:52%;height:52%}
.gr-mopts{display:flex;flex-wrap:wrap;gap:.35rem .9rem;background:var(--cream);border:1px solid var(--cream-b);border-radius:.7rem;padding:.55rem .8rem;margin:0 0 .6rem;font-size:.95rem}
.gr-mopts b{color:var(--ac)}
.gr-items.cols .gr-mopts,.gr-items.grid .gr-mopts{grid-column:1/-1}
.gr-items.cols:has(.gr-scene){grid-template-columns:repeat(2,minmax(0,1fr))}
@media(max-width:640px){.gr-items.cols:has(.gr-scene){grid-template-columns:minmax(0,1fr)}}
.gr-ml{display:inline-block;min-width:9rem;font-weight:600;margin-right:.5rem}
.gr-msel{font:inherit;font-size:1rem;padding:.3rem .5rem;border:1px solid var(--line);border-radius:.5rem;background:var(--card);color:var(--fg);min-width:4.2rem}
.gr-it.ok .gr-msel{border-color:var(--ok)}.gr-it.no .gr-msel{border-color:var(--bad)}

.gr-frame.form{background:var(--card);border:2px solid var(--line);border-radius:.5rem;box-shadow:none;background-image:repeating-linear-gradient(transparent 0 2.45rem,var(--line2) 2.45rem 2.5rem)}
.gr-frame.form .gr-fh{display:flex;align-items:center;gap:.5rem;margin:-.9rem -1rem .7rem;padding:.5rem 1rem;background:var(--ac);color:#fff;font-weight:700;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase}
.vk-card .vk-ico,.vk-shp .vk-ico{border-radius:inherit}
.vk-steck{display:flex;gap:1rem;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:1rem;padding:.9rem 1rem;box-shadow:var(--shadow)}
.vk-steck .ph{flex:0 0 7rem;height:7rem;border-radius:.8rem;overflow:hidden;background:var(--sky1)}.vk-steck .ph svg{width:100%;height:100%;display:block}
.vk-steck p{margin:0;font-family:Newsreader,serif;font-size:1.08rem;line-height:1.5}
@media(max-width:520px){.vk-steck{flex-direction:column;align-items:flex-start}}

/* Vocabulary chapters share a single reading column, including the C1 studio. */
article.vocab-chapter{max-width:60rem;margin:0 auto;padding:0 0 5rem;overflow-wrap:anywhere;--vocab-nav:3.1rem;--vocab-offset:calc(var(--vocab-header, 65px) + var(--vocab-nav))}
.vocab-chapter :is(button,a,summary,select,input):focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.vocab-chapter :is(#grs-l,#grs-k,#grs-u,#grs-s,.gr-ue,button,select,input,summary){scroll-margin-top:calc(var(--vocab-offset) + .6rem)}
.vocab-chapter section[tabindex="-1"]:focus{outline:none}
.vocab-meta,.vocab-nav,.vocab-tools,.vk-markbar,.vk-selbar{display:flex;align-items:center;gap:.7rem}
.vocab-meta{justify-content:space-between;color:var(--mut);font-size:.85rem;font-weight:500}
.vocab-meta a,.vocab-nav a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none}
.vocab-meta a:hover,.vocab-nav a:hover{color:var(--ac)}
.vocab-chapter .vocab-title{font:550 clamp(2.1rem,4.7vw,3.45rem)/1.1 Fraunces,serif;letter-spacing:-.035em;margin:.5rem 0 1rem;max-width:none;hyphens:auto;text-wrap:balance}
.vocab-nav{position:sticky;top:var(--vocab-header,65px);z-index:16;gap:clamp(1rem,5vw,2.3rem);color:var(--mut);background:var(--bg);border-bottom:1px solid var(--line)}
.vocab-nav a{gap:.5rem;height:var(--vocab-nav);font-size:.95rem;font-weight:600;margin-bottom:-1px;border-bottom:2px solid transparent}
.vocab-nav span{font-size:.8rem;font-weight:500;font-variant-numeric:tabular-nums}
.vocab-nav a[aria-current]{color:var(--ac);border-bottom-color:currentColor}
.vocab-tools{flex-wrap:wrap;padding:.9rem 0 .4rem}
.vocab-search{display:flex;align-items:center;gap:.45rem;border:1px solid var(--line);border-radius:.65rem;background:var(--card);padding:0 .7rem;color:var(--mut);width:min(100%,21rem)}
.vocab-search:focus-within{outline:2px solid var(--ac)}
.vocab-chapter .vocab-search input[type=search]{flex:1;min-width:0;height:44px;font:inherit;font-size:1rem;color:var(--fg);background:none;border:0;padding:0;outline:none}
.vocab-search input::placeholder{color:var(--mut);font-size:.9rem}
.vocab-results,.vk-seln{color:var(--mut);font-size:.85rem}
.vocab-results:empty{display:none}
.vocab-chapter .btn{min-height:44px;white-space:normal;box-shadow:none}
.vocab-chapter .btn.sm{font-size:.85rem}
.vk-selbar{margin-left:auto;flex-wrap:wrap;gap:.4rem}
.vk-selbar.on{background:var(--bg);padding:.45rem 0}
.vocab-tools:has(.vk-selbar.on){position:sticky;top:var(--vocab-offset);background:var(--bg);z-index:15;box-shadow:0 1px var(--line)}
.vocab-chapter .vk-wg h3{margin:1.35rem 0 .5rem;font:550 1.35rem/1.25 Fraunces,serif;letter-spacing:-.02em;color:var(--fg)}
.vk-wg ul{list-style:none;padding:0;margin:0}
.vk-wr,.vk-wg li{border-bottom:1px solid var(--line)}
.vk-wr.pair .vk-we:not([hidden])~.vk-we:not([hidden]){border-top:1px dashed var(--line)}
.vk-we{display:flex;align-items:center;min-width:0}
.vk-we[hidden],.vk-wr[hidden]{display:none}
.vk-we:hover{background:var(--line2)}
.vocab-chapter .vk-open{display:grid;align-items:baseline;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.1rem 1.5rem;flex:1;min-width:0;min-height:48px;padding:.67rem .25rem;border:0;background:none;color:var(--fg);font:inherit;text-align:left;overflow-wrap:anywhere;line-height:1.5}
.vk-open:hover b{text-decoration:underline;text-underline-offset:.2em;text-decoration-color:var(--ac)}
.vk-open b,.vk-open .vk-ar{font-size:1.025rem;font-weight:600}
.vk-pn,.vk-open [lang=en]{color:var(--mut);font-size:.94rem}
.vk-mk{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;background:none;border:0}
.vk-mk span{display:grid;place-items:center;width:1.2rem;height:1.2rem;border:1.5px solid color-mix(in srgb,var(--mut) 53%,var(--line));border-radius:50%;color:transparent}
.vk-mk svg{width:14px;height:14px;stroke-width:3}
.vk-mk:hover span{border-color:var(--ac);color:var(--ac)}
.vk-we.known .vk-mk span{background:var(--ok);border-color:var(--ok);color:white}
.vk-we.picked{background:var(--ac-salt);box-shadow:inset 3px 0 var(--ac)}
.selmode .vk-mk{display:none}
.selmode .vk-open{padding-left:.75rem;cursor:copy}
.selmode .vk-open[aria-pressed=true] .vk-wt::before{content:'✓ ';color:var(--ac)}
.vk-markbar{flex-wrap:wrap;justify-content:space-between;font-size:.88rem;color:var(--mut);margin:1rem 0 .25rem}
.vocab-sources{font-size:.85rem;color:var(--mut);line-height:1.7}
.vocab-sources summary,.vocab-chapter .vk-practice-fold summary{padding:.65rem 0;min-height:44px;cursor:pointer}
.vocab-chapter #grs-u{margin-top:2rem;padding-top:1.5rem;border-top:1px solid var(--line)}
.vocab-chapter #vocab-exercises{font:550 2rem/1.2 Fraunces,serif;letter-spacing:-.03em;margin:0}
.vocab-chapter :is(.gr-prog,.vw-progress){display:flex;gap:.8rem;flex-wrap:wrap;align-items:center;max-width:32rem;font-size:.9rem;margin:1.2rem 0}
.vocab-chapter :is(.gr-bar,.vw-progress-line){flex:1;height:4px;background:var(--line)}
.vocab-chapter .gr-bar i{background:var(--ac)}
.vocab-chapter :is(.gr-round-nav,.vw-exercise-controls){margin:1rem 0;gap:.5rem}
.vocab-chapter :is(.gr-round-nav,.vw-exercise-controls) label{flex:1 1 12rem;font-size:.85rem;color:var(--mut)}
.vocab-chapter :is(.gr-round-nav,.vw-exercise-controls) select{width:100%;min-width:0;min-height:44px;border-radius:.6rem;font-size:1rem;text-overflow:ellipsis;padding:.55rem .65rem}
.vocab-chapter [data-round-step]{width:44px;justify-content:center;font-size:1.15rem}
.vocab-chapter [data-round-step]:disabled{opacity:.45;cursor:default}
.vocab-chapter .gr-ue{border:0;box-shadow:none;background:none;padding:.25rem 0 1rem}
.vocab-chapter .gr-uen{font:600 .8rem Inter,sans-serif;text-transform:none;letter-spacing:0;background:none;padding:0}
.vocab-chapter .gr-ue[hidden]+.vk-more{display:none}
.vocab-chapter .vk-practice-fold{border:0;border-top:1px solid var(--line);border-radius:0;margin:0;padding:.3rem 0}
.vocab-chapter .gr-welt{box-shadow:none;margin:1rem 0;border-radius:1rem}
.vocab-chapter .gr-welt-txt h2{font:550 1.45rem/1.2 Fraunces,serif;letter-spacing:-.02em}
.vocab-chapter .gr-welt-txt :is(p,small){margin:0;color:var(--mut);font-size:.92rem}
.vocab-chapter .gr-welt-txt small{font-size:.8rem}
.vocab-chapter #grs-l{margin:1rem 0 1.2rem}
.vocab-chapter #grs-l>summary{display:flex;align-items:center;gap:.75rem;cursor:pointer;list-style:none;padding:.9rem 1rem;min-height:58px;background:var(--card);border:1px solid var(--line);border-radius:.8rem;color:var(--mut);font-size:.88rem}
.vocab-chapter #grs-l>summary::-webkit-details-marker{display:none}
.vocab-chapter #grs-l>summary:hover{border-color:var(--ac)}
.vocab-chapter #grs-l>summary strong{font:550 1.25rem/1.3 Fraunces,serif;color:var(--fg)}
.vk-disclose{margin-left:auto;display:inline-flex;align-items:center;gap:.4rem;color:var(--ac);font-weight:600}
#grs-l:not([open]) .vk-disclose span+span,#grs-l[open] .vk-disclose span:first-child{display:none}
#grs-l[open] .vk-disclose svg{transform:rotate(180deg)}
.vocab-chapter #grs-k{min-width:0;outline:none}
.vocab-chapter #vk-practice{scroll-margin-top:calc(var(--vocab-offset) + .65rem)}
.vocab-chapter [data-vpractice]:empty{min-height:645px}
@media(max-width:440px){
 .vocab-nav{justify-content:space-between;gap:.3rem}
 .vocab-nav a{font-size:.88rem;gap:.25rem}
 .vocab-chapter #grs-l>summary{padding:.8rem .65rem;gap:.5rem;font-size:.8rem}
 .vocab-chapter #grs-l>summary strong{font-size:1.1rem}
}
@media(max-width:370px){.vocab-nav a span{display:none}}
@media(max-width:640px){
 .vocab-search{flex:1 1 12rem;width:auto;min-width:0}
 .vocab-chapter .vk-open{grid-template-columns:minmax(0,1fr)}
 .vocab-chapter .gr-prog .gr-bar{order:1;flex-basis:100%}
 .vocab-tools:has(.vk-selbar.on){position:static}
 .vk-selbar{margin-left:0}
 .vocab-chapter .gr-round-nav label{flex-basis:9rem}
}
`;
function css() { if (!$('grcss')) { const s = document.createElement('style'); s.id = 'grcss'; s.textContent = CSS; document.head.appendChild(s); } }

/* ---------- illustrations (drawn in code, follow light/dark theme) ---------- */
const ART = {
  kite() {
    return PAGE.svg('<image href="assets/grammar/kite.webp" width="520" height="360" preserveAspectRatio="xMidYMid slice"/>',
      'Ein Opa schenkt seinem Enkel einen Drachen.');
  },
  vcover() {
    const card = (x, y, r, ar, w, c) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-92" y="-40" width="184" height="80" rx="14" fill="var(--card)" stroke="var(--line)" stroke-width="2"/><rect x="-92" y="-40" width="184" height="9" rx="4" fill="${c}"/>
      <text x="0" y="16" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="26" fill="var(--fg)"><tspan fill="${c}" font-family="Inter,sans-serif" font-size="17">${ar} </tspan>${w}</text></g>`;
    return `<svg viewBox="0 0 520 300" role="img" aria-label="Wortkarten: der Bruder, die Familie, das Kind"><ellipse cx="260" cy="270" rx="200" ry="14" fill="var(--ink)" opacity=".08"/>` +
      card(170, 190, -8, 'die', 'Familie', 'var(--die)') + card(350, 200, 7, 'das', 'Kind', 'var(--das)') + card(262, 110, -2, 'der', 'Bruder', 'var(--der)') +
      `<path d="M440 70l6 14l15 2l-11 10l3 15l-13 -7l-13 7l3 -15l-11 -10l15 -2z" fill="var(--sun)"/><circle cx="84" cy="96" r="7" fill="var(--sun)" opacity=".7"/></svg>`;
  },
  cover() {
    const tile = (x, y, r, t, c, s) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-38" y="-22" width="76" height="44" rx="12" fill="var(--${s})" stroke="var(--${c})" stroke-width="2"/><text y="8" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="22" fill="var(--${c})">${t}</text></g>`;
    return `<svg viewBox="0 0 320 230" role="img" aria-label="Ein offenes Buch mit Artikeln">
<image href="assets/grammar/desk.webp" width="320" height="230" preserveAspectRatio="xMidYMid slice"/>
${tile(65, 49, -7, 'der', 'nom', 'nom-s')}${tile(252, 48, 7, 'dem', 'dat', 'dat-s')}${tile(160, 34, 0, 'den', 'akk', 'akk-s')}
</svg>`;
  }
};

/* ---------- drawing kit: chapters compose their pictures from these pieces ---------- */
const K = {
  svg: (inner, label) => `<svg viewBox="0 0 520 360" role="img" aria-label="${H(label)}">${inner}</svg>`,
  grad: () => `<defs><linearGradient id="grsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient></defs><rect width="520" height="360" fill="url(#grsky)"/>`,
  clouds: () => `<g fill="var(--cloud)"><ellipse cx="90" cy="62" rx="38" ry="12"/><ellipse cx="110" cy="53" rx="22" ry="14"/><ellipse cx="318" cy="38" rx="28" ry="9"/><ellipse cx="334" cy="31" rx="15" ry="9"/></g>`,
  sun: (x = 446, y = 66) => `<circle cx="${x}" cy="${y}" r="38" fill="var(--sun)" opacity=".25"/><circle cx="${x}" cy="${y}" r="25" fill="var(--sun)"/>`,
  sky: (sun = true) => K.grad() + (sun ? K.sun() : '') + K.clouds() + `<path d="M0 262Q120 214 250 250T520 238V360H0Z" fill="var(--hill2)"/><path d="M0 300Q170 264 310 292T520 284V360H0Z" fill="var(--hill1)"/>`,
  room: (win = true) => `<rect width="520" height="360" fill="var(--wall)"/><rect y="296" width="520" height="64" fill="var(--floor)"/><rect y="292" width="520" height="6" fill="var(--wood)" opacity=".55"/>` +
    (win ? `<rect x="380" y="52" width="104" height="116" rx="8" fill="var(--sky1)" stroke="var(--wood)" stroke-width="6"/><circle cx="458" cy="84" r="11" fill="var(--sun)"/><path d="M432 52V168M380 110H484" stroke="var(--wood)" stroke-width="4"/>` : ''),
  street: () => K.grad() + K.clouds() + `<g opacity=".55"><rect x="20" y="150" width="70" height="140" fill="var(--hill2)"/><rect x="96" y="120" width="56" height="170" fill="var(--hill1)"/><rect x="380" y="136" width="62" height="154" fill="var(--hill1)"/><rect x="446" y="168" width="60" height="122" fill="var(--hill2)"/>
<g fill="var(--sky1)"><rect x="34" y="168" width="14" height="14"/><rect x="60" y="168" width="14" height="14"/><rect x="34" y="198" width="14" height="14"/><rect x="60" y="198" width="14" height="14"/><rect x="108" y="140" width="12" height="12"/><rect x="128" y="140" width="12" height="12"/><rect x="108" y="168" width="12" height="12"/><rect x="128" y="168" width="12" height="12"/><rect x="394" y="156" width="12" height="12"/><rect x="416" y="156" width="12" height="12"/><rect x="394" y="184" width="12" height="12"/><rect x="416" y="184" width="12" height="12"/></g></g>
<rect y="288" width="520" height="72" fill="var(--metal)" opacity=".5"/><rect y="284" width="520" height="8" fill="var(--card)" opacity=".7"/><path d="M0 334H520" stroke="var(--card)" stroke-width="4" stroke-dasharray="26 22" opacity=".7"/>`,
  shadow: (x, w = 44, y = 328) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="7" fill="var(--ink)" opacity=".14"/>`,
  /* a person standing with feet at (x,y). o: s scale, shirt, skin 1–4, hair short|curly|long|bun|white|bald, hc, pants, dress, apron,
     armL/armR down|up|wave|out|hold|hip|chest|front, face smile|open|o|sleep|flat, glasses, beard, flip, extra (drawn in the figure's frame) */
  person(o) {
    const s = o.s || 1, sh = o.shirt || 'var(--nom)', sk = 'var(--skin' + (o.skin || 1) + ')', sk2 = 'var(--skin' + ({ 1: 2, 2: 2, 3: '3b', 4: '4b' }[o.skin || 1]) + ')';
    const hc = o.hc || 'var(--hair2)', pants = o.pants || 'var(--pants)', hair = o.hair || 'short';
    const P = { down: [6, 54], up: [12, -54], wave: [34, -50], out: [48, 18], hold: [-12, 30], hip: [18, 38], chest: [-20, 4], front: [30, 26] };
    const arm = (side, pose) => {
      const sx = side * 21, sy = -122, d = P[pose] || P.down, hx = sx + side * d[0], hy = sy + d[1];
      const cx = sx + side * (pose === 'down' ? 6 : pose === 'chest' || pose === 'hold' ? 8 : 20), cy = (sy + hy) / 2 + (pose === 'up' || pose === 'wave' ? 14 : 8);
      return `<path d="M${sx} ${sy}Q${cx} ${cy} ${hx} ${hy}" stroke="${sh}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="${hx}" cy="${hy}" r="6.5" fill="${sk}"/>`;
    };
    const hairBack = hair === 'long' ? `<path d="M-25 -158Q-28 -192 0 -188Q28 -192 25 -158V-116Q17 -108 12 -118V-146Q0 -164-12 -146V-118Q-17 -108-25 -116Z" fill="${hc}"/>` : '';
    const cap = `<path d="M-23 -162Q-24 -188 0 -188Q24 -188 23 -162Q15 -178 0 -175Q-15 -178-23 -162Z" fill="${hc}"/>`;
    const hairFront = {
      short: cap, bun: `<circle cx="0" cy="-192" r="10" fill="${hc}"/>` + cap,
      long: `<path d="M-23 -160Q-24 -188 0 -188Q24 -188 23 -160Q12 -180-2 -172Q-14 -180-23 -160Z" fill="${hc}"/>`,
      curly: `<g fill="${hc}"><circle cx="-16" cy="-174" r="9"/><circle cx="-6" cy="-182" r="10"/><circle cx="7" cy="-182" r="10"/><circle cx="17" cy="-174" r="9"/><circle cx="21" cy="-163" r="6"/><circle cx="-21" cy="-163" r="6"/></g>`,
      white: `<path d="M-24 -156Q-27 -180-12 -186Q-22 -172-18 -154zM24 -156Q27 -180 12 -186Q22 -172 18 -154z" fill="var(--hair1)"/>`, bald: ''
    }[hair] || '';
    const mouth = { smile: '<path d="M-7 -150Q0 -144 7 -150" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" fill="none"/>', open: '<path d="M-7 -151Q0 -139 7 -151Z" fill="var(--ink)"/>',
      o: '<ellipse cx="0" cy="-148" rx="3.2" ry="4" fill="var(--ink)"/>', flat: '<path d="M-6 -149H6" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>' }[o.face || 'smile'] || '';
    const eyes = o.face === 'sleep' ? '<path d="M-11 -160q3 3 6 0M5 -160q3 3 6 0" stroke="var(--ink)" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-5 -149H5" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>'
      : '<circle cx="-8" cy="-160" r="2.5" fill="var(--ink)"/><circle cx="8" cy="-160" r="2.5" fill="var(--ink)"/>' + mouth;
    const legs = o.dress ? `<rect x="-16" y="-58" width="10" height="58" rx="5" fill="${sk}"/><rect x="6" y="-58" width="10" height="58" rx="5" fill="${sk}"/>`
      : `<rect x="-19" y="-62" width="15" height="62" rx="7" fill="${pants}"/><rect x="4" y="-62" width="15" height="62" rx="7" fill="${pants}"/>`;
    return `<g transform="translate(${o.x} ${o.y || 326}) scale(${o.flip ? -s : s} ${s})">${legs}<ellipse cx="-12" cy="0" rx="12" ry="5" fill="var(--ink)"/><ellipse cx="12" cy="0" rx="12" ry="5" fill="var(--ink)"/>
<path d="M-27 -72Q-27 -134 0 -134Q27 -134 27 -72V-60Q27 -54 21 -54H-21Q-27 -54-27 -60Z" fill="${sh}"/>${o.dress ? `<path d="M-25 -80L-36 -42Q0 -34 36 -42L25 -80Z" fill="${o.dress}"/>` : ''}
${o.apron ? `<path d="M-15 -114H15V-50H-15Z" fill="${o.apron}"/>` : ''}${o.under || ''}${arm(-1, o.armL || 'down')}${arm(1, o.armR || 'down')}
${hairBack}<rect x="-6" y="-146" width="12" height="16" rx="5" fill="${sk}"/><circle cx="0" cy="-160" r="23" fill="${sk}"/>
<circle cx="-23" cy="-158" r="4.5" fill="${sk2}"/><circle cx="23" cy="-158" r="4.5" fill="${sk2}"/>${hairFront}${eyes}<g fill="var(--die)" opacity=".28"><circle cx="-13" cy="-151" r="3.5"/><circle cx="13" cy="-151" r="3.5"/></g>
${o.glasses ? '<g fill="none" stroke="var(--ink)" stroke-width="1.8"><circle cx="-8" cy="-160" r="6.5"/><circle cx="8" cy="-160" r="6.5"/><path d="M-1.5 -160h3"/></g>' : ''}
${o.beard ? `<path d="M-19 -158Q-20 -132 0 -130Q20 -132 19 -158Q14 -146 0 -144Q-14 -146-19 -158Z" fill="${o.beard}"/><path d="M-6 -149Q0 -146 6 -149" stroke="var(--ink)" stroke-width="2" fill="none"/>` : ''}${o.extra || ''}</g>`;
  },
  /* speech bubble; *word* is highlighted. tail l|r|c */
  bubble(x, y, t, o = {}) {
    const len = u => Math.round(u.replace(/\*/g, '').length * 7.5 + 30);
    // long text: two lines, split at a space near the middle (never inside a *highlight*)
    let lines = [t];
    if (len(t) > 470) {
      let best = -1;
      for (let k = 0; k < t.length; k++) if (t[k] === ' ' && (t.slice(0, k).split('*').length % 2) && (best < 0 || Math.abs(k - t.length / 2) < Math.abs(best - t.length / 2))) best = k;
      if (best > 0) lines = [t.slice(0, best), t.slice(best + 1)];
    }
    const w = Math.max(o.w || 0, ...lines.map(len)), h = lines.length > 1 ? 54 : 34;
    x = Math.min(Math.max(x, w / 2 + 6), 514 - w / 2); const c = o.c ? `var(--${o.c})` : 'var(--card)', tc = o.c ? 'var(--card)' : 'var(--ink)';
    const tx = x + (o.tail === 'r' ? w / 4 : o.tail === 'c' ? 0 : -w / 4), dir = o.tail === 'r' ? 1 : o.tail === 'c' ? 0 : -1, st = o.c ? '' : 'stroke="var(--line)" stroke-width="1.5"';
    const fmt = u => H(u).replace(/\*([^*]+)\*/g, `<tspan fill="${o.c ? 'var(--card)' : 'var(--ac)'}" font-weight="800">$1</tspan>`);
    const txt = lines.length > 1 ? lines.map((u, k) => `<tspan x="${x}" dy="${k ? 19 : -5}">${fmt(u)}</tspan>`).join('') : fmt(t);
    return `<g><path d="M${tx - 7} ${y + h / 2 - 2}L${tx + 7} ${y + h / 2 - 2}L${tx + dir * 10} ${y + h / 2 + 11}Z" fill="${c}" ${st}/><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="17" fill="${c}" ${st}/>
<path d="M${tx - 6} ${y + h / 2 - 1}H${tx + 6}" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="14.5" fill="${tc}">${txt}</text></g>`;
  },
  tag: (x, y, t, c) => `<g transform="translate(${x} ${y})"><rect x="${-(t.length * 4.7 + 14)}" y="-14" width="${t.length * 9.4 + 28}" height="27" rx="13.5" fill="var(--${c})"/><text y="4.5" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="14" fill="var(--card)">${H(t)}</text></g>`,
  notes: (x, y) => `<g opacity=".9"><path d="M${x} ${y}v-26l14-4v24" stroke="var(--dat)" stroke-width="2.4" fill="none"/><ellipse cx="${x - 4}" cy="${y}" rx="5" ry="4" fill="var(--dat)"/><ellipse cx="${x + 10}" cy="${y - 4}" rx="5" ry="4" fill="var(--dat)"/>
<path d="M${x + 34} ${y - 30}v-20" stroke="var(--akk)" stroke-width="2.4"/><ellipse cx="${x + 30}" cy="${y - 30}" rx="5" ry="4" fill="var(--akk)"/></g>`,
  table: (x, y, w) => `<g><rect x="${x - w / 2}" y="${y}" width="${w}" height="10" rx="4" fill="var(--wood)"/><rect x="${x - w / 2 + 12}" y="${y + 10}" width="8" height="${326 - y - 10}" fill="var(--wood)" opacity=".85"/><rect x="${x + w / 2 - 20}" y="${y + 10}" width="8" height="${326 - y - 10}" fill="var(--wood)" opacity=".85"/></g>`,
  cup: (x, y) => `<g><path d="M${x - 11} ${y - 22}h22l-3 22h-16z" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><path d="M${x + 11} ${y - 17}q9 0 7 8q-2 6-9 5" fill="none" stroke="var(--ink)" stroke-width="1.5"/><path d="M${x - 4} ${y - 28}q4-6 0-12M${x + 4} ${y - 28}q4-6 0-12" stroke="var(--mut)" stroke-width="1.6" fill="none" opacity=".7"/></g>`,
  plate: (x, y) => `<g><path d="M${x - 18} ${y - 5}q18-24 36 0z" fill="var(--nom)"/><circle cx="${x - 6}" cy="${y - 13}" r="3" fill="var(--die)"/><circle cx="${x + 6}" cy="${y - 11}" r="3" fill="var(--das)"/><ellipse cx="${x}" cy="${y - 3}" rx="26" ry="5" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/></g>`,
  boxes: (x, y) => `<g stroke="var(--ink)" stroke-opacity=".3" stroke-width="1.5"><rect x="${x - 34}" y="${y - 36}" width="68" height="36" rx="3" fill="var(--wood)"/><rect x="${x - 28}" y="${y - 70}" width="56" height="34" rx="3" fill="var(--floor)"/><rect x="${x - 22}" y="${y - 100}" width="44" height="30" rx="3" fill="var(--wood)"/>
<path d="M${x - 34} ${y - 18}h68M${x - 28} ${y - 53}h56M${x - 22} ${y - 85}h44" stroke="var(--card)" stroke-opacity=".6" stroke-width="3"/></g>`,
  cart: (x, y) => `<g><rect x="${x - 40}" y="${y - 104}" width="14" height="34" rx="3" fill="var(--card)" stroke="var(--ac)" stroke-width="2"/><circle cx="${x - 12}" cy="${y - 82}" r="12" fill="var(--die)"/><path d="M${x - 12} ${y - 94}q3-6 8-6" stroke="var(--das)" stroke-width="3" fill="none"/>
<path d="M${x + 2} ${y - 76}l30-34" stroke="var(--nom)" stroke-width="9" stroke-linecap="round"/><circle cx="${x + 26}" cy="${y - 84}" r="9" fill="var(--das)"/>
<path d="M${x - 50} ${y - 76}h84l-9 36h-67z" fill="var(--metal)" opacity=".35"/><path d="M${x - 76} ${y - 92}h16l10 62h70l12-46h-86" fill="none" stroke="var(--metal)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="${x - 36}" cy="${y - 10}" r="9" fill="var(--ink)"/><circle cx="${x + 18}" cy="${y - 10}" r="9" fill="var(--ink)"/></g>`,
  guitar: (x, y, r = -35) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-4" y="-92" width="8" height="66" rx="2" fill="var(--wood)"/><rect x="-7" y="-104" width="14" height="16" rx="3" fill="var(--ink)"/>
<circle cx="0" cy="-14" r="17" fill="var(--nom)"/><circle cx="0" cy="12" r="22" fill="var(--nom)"/><circle cx="0" cy="-4" r="6" fill="var(--ink)"/><path d="M-2 -92V24M2 -92V24" stroke="var(--card)" stroke-width=".8" opacity=".8"/></g>`,
  car: (x, y, c = 'var(--die)') => `<g><path d="M${x - 78} ${y - 14}v-26q0-10 10-12l26-4l20-24q6-6 16-6h40q10 0 16 8l18 22q24 2 26 14v28z" fill="${c}"/>
<path d="M${x - 34} ${y - 58}l16-20h30v20zM${x + 18} ${y - 58}v-20h22l14 20z" fill="var(--sky1)" opacity=".9"/><circle cx="${x - 44}" cy="${y - 12}" r="15" fill="var(--ink)"/><circle cx="${x - 44}" cy="${y - 12}" r="6" fill="var(--metal)"/><circle cx="${x + 50}" cy="${y - 12}" r="15" fill="var(--ink)"/><circle cx="${x + 50}" cy="${y - 12}" r="6" fill="var(--metal)"/></g>`,
  bus: (x, y) => `<g><rect x="${x - 96}" y="${y - 108}" width="192" height="92" rx="14" fill="var(--nom)"/><rect x="${x - 96}" y="${y - 40}" width="192" height="8" fill="var(--ink)" opacity=".18"/>
<g fill="var(--sky1)"><rect x="${x - 84}" y="${y - 96}" width="36" height="34" rx="5"/><rect x="${x - 42}" y="${y - 96}" width="36" height="34" rx="5"/><rect x="${x}" y="${y - 96}" width="36" height="34" rx="5"/><rect x="${x + 44}" y="${y - 96}" width="40" height="52" rx="5"/></g>
<circle cx="${x - 56}" cy="${y - 14}" r="14" fill="var(--ink)"/><circle cx="${x + 54}" cy="${y - 14}" r="14" fill="var(--ink)"/><rect x="${x - 70}" y="${y - 124}" width="58" height="16" rx="4" fill="var(--ink)" opacity=".85"/><text x="${x - 41}" y="${y - 112}" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="700" fill="var(--sun)">Linie 7</text></g>`,
  bike: (x, y) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="${x - 40}" cy="${y - 26}" r="24" stroke="var(--ink)" stroke-width="4"/><circle cx="${x + 40}" cy="${y - 26}" r="24" stroke="var(--ink)" stroke-width="4"/>
<path d="M${x - 40} ${y - 26}l26-36h40l14 36M${x - 14} ${y - 62}l18 36l36 0M${x + 26} ${y - 62}l-4-14h12M${x - 20} ${y - 70}h14" stroke="var(--akk)" stroke-width="5"/></g>`,
  sign: (x, y, kind = 'P') => `<g><rect x="${x - 3}" y="${y - 150}" width="6" height="150" fill="var(--metal)"/><circle cx="${x}" cy="${y - 168}" r="30" fill="var(--der)" stroke="var(--bad)" stroke-width="8"/><path d="M${x - 20} ${y - 188}l40 40${kind === 'X' ? `M${x + 20} ${y - 188}l-40 40` : ''}" stroke="var(--bad)" stroke-width="8"/></g>`,
  stop: (x, y) => `<g><rect x="${x - 3}" y="${y - 130}" width="6" height="130" fill="var(--metal)"/><circle cx="${x}" cy="${y - 140}" r="20" fill="var(--sun)" stroke="var(--das)" stroke-width="4"/><text x="${x}" y="${y - 134}" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="800" fill="var(--das)">H</text></g>`,
  icon: (x, y, t, c) => `<g transform="translate(${x} ${y})"><circle r="26" fill="var(--${c}-s)" stroke="var(--${c})" stroke-width="2"/><text y="6" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="17" fill="var(--${c})">${H(t)}</text></g>`,
  arrow: (d, c = 'var(--ac)') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.4" stroke-dasharray="5 6" stroke-linecap="round"/>`,
  dog: (x, y, o = {}) => { const c = o.c || 'var(--wood)', s = o.s || 1;
    return `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})"><path d="M-32 -42q-16 -14 -10 -32" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
<rect x="-27" y="-30" width="10" height="30" rx="5" fill="${c}"/><rect x="-12" y="-30" width="10" height="30" rx="5" fill="${c}"/><rect x="12" y="-30" width="10" height="30" rx="5" fill="${c}"/><rect x="25" y="-30" width="10" height="30" rx="5" fill="${c}"/>
<ellipse cx="0" cy="-37" rx="37" ry="18" fill="${c}"/><circle cx="34" cy="-60" r="18" fill="${c}"/><ellipse cx="48" cy="-53" rx="12" ry="8.5" fill="var(--floor)"/><circle cx="58" cy="-56" r="4" fill="var(--ink)"/>
<path d="M23 -74q-12 4 -7 26q9 -6 11 -21z" fill="var(--hair2)"/><circle cx="39" cy="-64" r="2.6" fill="var(--ink)"/><path d="M22 -46q11 9 24 2" stroke="var(--die)" stroke-width="4.5" fill="none"/></g>`; },
  cat: (x, y, o = {}) => { const c = o.c || 'var(--pants)', s = o.s || 1;
    return `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})"><path d="M18 -6q36 -2 26 -36" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-27" rx="23" ry="28" fill="${c}"/>
<circle cx="0" cy="-64" r="18" fill="${c}"/><path d="M-16 -72l2 -19l13 11zM16 -72l-2 -19l-13 11z" fill="${c}"/><ellipse cx="-6" cy="-66" rx="3" ry="4" fill="var(--sun)"/><ellipse cx="6" cy="-66" rx="3" ry="4" fill="var(--sun)"/>
<path d="M-3 -57l3 3l3 -3" stroke="var(--die)" stroke-width="2" fill="none"/><path d="M-10 -58h-13M-10 -55l-12 4M10 -58h13M10 -55l12 4" stroke="var(--card)" stroke-width="1.2" opacity=".6"/></g>`; },
  bird: (x, y, c = 'var(--akk)') => `<g transform="translate(${x} ${y})"><path d="M-14 2l-14 5l5 -10z" fill="${c}"/><ellipse rx="17" ry="12" fill="${c}"/><circle cx="12" cy="-9" r="9" fill="${c}"/>
<path d="M20 -10l10 3l-10 4z" fill="var(--sun)"/><circle cx="15" cy="-11" r="2" fill="var(--ink)"/><path d="M-4 -3q-9 -15 -22 -8q9 2 11 11z" fill="var(--card)" opacity=".45"/><path d="M-2 11v7M4 11v7" stroke="var(--sun)" stroke-width="2"/></g>`,
  tree: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-110" width="18" height="110" rx="6" fill="var(--wood)"/><g fill="var(--hill1)"><circle cx="-34" cy="-122" r="34"/><circle cx="30" cy="-128" r="38"/><circle cx="-2" cy="-166" r="40"/></g><g fill="var(--hill2)" opacity=".7"><circle cx="-14" cy="-176" r="16"/><circle cx="34" cy="-140" r="14"/></g></g>`,
  gift: (x, y, c = 'var(--die)', w = 46) => `<g><rect x="${x - w / 2}" y="${y - w * .8}" width="${w}" height="${w * .8}" rx="4" fill="${c}"/><rect x="${x - w / 2 - 3}" y="${y - w * .8 - 8}" width="${w + 6}" height="11" rx="3" fill="${c}"/>
<rect x="${x - 4}" y="${y - w * .8 - 8}" width="8" height="${w * .8 + 8}" fill="var(--sun)"/><path d="M${x} ${y - w * .8 - 8}q-16 -16 -18 -2q4 6 18 2q16 4 18 -2q-2 -14 -18 2z" fill="var(--sun)"/></g>`,
  jacket: (x, y, c) => `<g><path d="M${x} ${y}v-8q0-6 6-6" stroke="var(--metal)" stroke-width="3" fill="none"/><path d="M${x - 26} ${y + 14}L${x} ${y}L${x + 26} ${y + 14}" stroke="var(--metal)" stroke-width="3" fill="none"/>
<path d="M${x - 24} ${y + 12}L${x - 36} ${y + 66}H${x - 24}L${x - 20} ${y + 40}V${y + 92}H${x + 20}V${y + 40}L${x + 24} ${y + 66}H${x + 36}L${x + 24} ${y + 12}L${x + 8} ${y + 6}L${x} ${y + 24}L${x - 8} ${y + 6}Z" fill="${c}"/><path d="M${x} ${y + 24}V${y + 92}" stroke="var(--card)" stroke-width="1.5" opacity=".6"/></g>`,
  apples: (x, y, n = 5) => Array.from({ length: n }, (_, i) => { const cx = x + (i % 3) * 18 - 18 + (i >= 3 ? 9 : 0), cy = y - 9 - (i >= 3 ? 15 : 0);
    return `<circle cx="${cx}" cy="${cy}" r="10" fill="var(--die)"/><path d="M${cx} ${cy - 10}v-5" stroke="var(--wood)" stroke-width="2"/><ellipse cx="${cx + 4}" cy="${cy - 13}" rx="4" ry="2" fill="var(--das)"/>`; }).join(''),
  bananas: (x, y) => [0, 1, 2].map(i => `<path d="M${x - 24 + i * 6} ${y - 6 - i * 7}q24 14 46 -10q-20 8 -46 4z" fill="var(--sun)" stroke="var(--nom)" stroke-width="1.5"/>`).join(''),
  oranges: (x, y) => [[-14, -9], [6, -9], [26, -9], [-4, -26], [16, -26]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="10" fill="var(--nom)"/>`).join('')
};

// The still kit is scoped to grammar pages. Other consumers keep K.
const PAGE = window.GRAM_ART?.lessonKit?.(K) || K;
const still = scene => window.GRAM_ART.lesson(PAGE, scene);
function chapterStill(c) {
  if (c.scene && typeof c.art!=='function') return still(c.scene);
  const reference = isRef(c.n) && window.GRAM_ART?.reference?.(c.n);
  if (reference) return reference;
  return typeof c.art==='function' ? c.art(c.vocab ? K : PAGE) : ART[c.art]?.() || '';
}

/* ---------- text helpers ---------- */
// {n:…} Nominativ, {d:…} Dativ, {a:…} Akkusativ, {e:…} Endung/wichtiger Teil, {v:…} Verb (Position 2), {t:…} Verbteil am Ende
const plain = s => s.replace(/\{p:[^}]*\}\s*/g, '').replace(/\[\[\^/g, '[[').replace(/\{[ndaevt]:([^}]*)\}/g, '$1').replace(/\(\(([^|)]*)[^)]*\)\)/g, '$1').replace(/\[\[([^\]|]*)[^\]]*\]\]/g, '$1').replace(/\[|\]/g, '');
const wrapWords = t => H(t).replace(/[A-Za-zÄÖÜäöüß]+/g, w => `<span class="gw">${w}</span>`);
const wrapWordsDe = wrapWords;
function fmt(s) {
  // a translated explanation (js/lesson-help.js marks it) keeps its German examples tappable, but not its own words
  const wrapWords = window.LessonHelp && LessonHelp.isMarked(s) ? H : wrapWordsDe;
  let out = '', last = 0, m; const re = /\{([ndaevt]):([^}]*)\}/g;
  while ((m = re.exec(s))) {
    const before = s.slice(last, m.index), glued = m[1] === 'e' && /[A-Za-zÄÖÜäöüß]$/.test(before);
    // an ending glued to its stem: keep the whole word tappable as one
    if (glued) { const wm = /[A-Za-zÄÖÜäöüß]+$/.exec(before); out += wrapWords(before.slice(0, wm.index)) + `<span class="gw">${H(wm[0])}<span class="cs e">${H(m[2])}</span></span>`; }
    else out += wrapWords(before) + `<span class="cs ${m[1]}">${m[1] === 'e' ? H(m[2]) : wrapWordsDe(m[2])}</span>`;
    last = re.lastIndex;
  }
  return out + wrapWords(s.slice(last));
}
// highlight markup inside text that may already contain HTML (notes under tables, card texts)
const rich = s => String(s == null ? '' : s).replace(/\{([ndaevt]):([^}]*)\}/g, (m, k, t) => `<span class="cs ${k}">${t}</span>`);
const sayBtn = s => `<button class="gr-say" data-say="${H(plain(s))}" title="${H(U('Anhören'))}" aria-label="${H(U('Anhören'))}">${icn('volume-2')}</button>`;
function talk(t) { if (typeof speak === 'function') speak(t); }
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// apos: an exercise marked `apostrophe: true` (e.g. the genitive Hans' / Max') keeps the apostrophe as part of the answer;
// every way of typing it (’ ‘ ʼ ´ `) counts as the same mark. Everywhere else apostrophes are ignored as before.
const keepApos = (s, commas) => { s = s.normalize('NFC').replace(/[’‘ʼ´`]/g, "'").replace(commas ? /[.!?;:„“"»«]/g : /[.,!?;:„“"»«]/g, ' '); return (commas ? s.replace(/\s*,\s*/g, ', ') : s).replace(/\s+/g, ' ').trim(); };
const sentenceNorm = (s, commas = false, apos = false) => apos ? keepApos(s, commas) : commas ? s.normalize('NFC').replace(/[.!?;:„“\"'»«]/g, ' ').replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ').trim() : norm(s);
const norm = s => s.replace(/[.,!?;:„“"'»«]/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------- dictionary look-up for tapped words ---------- */
const BASEL = { dem: 'der', den: 'der', des: 'der', die: 'der', das: 'der', einem: 'ein', einen: 'ein', einer: 'ein', eine: 'ein', eines: 'ein',
  mir: 'ich', mich: 'ich', dir: 'du', dich: 'du', ihm: 'er', ihn: 'er', ihnen: 'sie', Ihnen: 'Sie', uns: 'wir', euch: 'ihr', es: 'es',
  bin: 'sein', bist: 'sein', ist: 'sein', sind: 'sein', seid: 'sein', war: 'sein', hast: 'haben', hat: 'haben', habt: 'haben',
  kann: 'können', kannst: 'können', könnt: 'können', muss: 'müssen', musst: 'müssen', müsst: 'müssen', darf: 'dürfen', darfst: 'dürfen', dürft: 'dürfen',
  will: 'wollen', willst: 'wollen', wollt: 'wollen', soll: 'sollen', sollst: 'sollen', sollt: 'sollen', möchte: ['möchten', 'mögen'], möchtest: ['möchten', 'mögen'], möchtet: ['möchten', 'mögen'],
  isst: 'essen', iss: 'essen', gibst: 'geben', gibt: 'geben', gib: 'geben', nimmst: 'nehmen', nimmt: 'nehmen', nimm: 'nehmen', liest: 'lesen', lies: 'lesen', siehst: 'sehen', sieht: 'sehen',
  sprichst: 'sprechen', spricht: 'sprechen', hilfst: 'helfen', hilft: 'helfen', hilf: 'helfen', triffst: 'treffen', trifft: 'treffen', vergisst: 'vergessen', fährst: 'fahren', fährt: 'fahren',
  schläfst: 'schlafen', schläft: 'schlafen', läufst: 'laufen', läuft: 'laufen', trägst: 'tragen', trägt: 'tragen', wäscht: 'waschen', hält: 'halten', sei: 'sein', seien: 'sein', weißt: 'wissen', weiß: 'wissen' };
function findWord(w) {
  if (typeof WIDX === 'undefined' || !WIDX.size) return null;
  const L = Object.assign({}, BASEL, (cur && cur.lemmas) || {});
  const lw = w.toLowerCase(), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const c = [].concat(L[w] || [], w, L[lw] || [], lw, cap(lw), lw + 'en', lw + 'n');
  for (const suf of ['st', 'est', 't', 'et', 'e', 'en', 'n', 'em', 'er', 'es', 's']) if (lw.endsWith(suf) && lw.length - suf.length >= 3) {
    const st = lw.slice(0, -suf.length); c.push(st + 'en', st + 'n', st, cap(st), cap(st) + 'e');
  }
  for (const x of c) if (x && WIDX.has(x)) return WIDX.get(x);
  return null;
}
function closePop() { const p = $('grpop'); if (p) p.remove(); }
async function pop(el) {
  closePop();
  if(typeof ensureDefinitions==='function'&&!FULL){
    const wait=document.createElement('div');wait.id='grpop';wait.className='gr-pop';wait.textContent='Wörterbuch wird geladen …';document.body.append(wait);
    try{await ensureDefinitions()}catch{
      if(document.getElementById('grpop')===wait){wait.textContent='Wörterbuch konnte nicht geladen werden. ';const retry=document.createElement('button');retry.className='btn sm';retry.textContent='Erneut versuchen';retry.onclick=()=>pop(el);wait.append(retry)}return;
    }
    if(!document.contains(el)||document.getElementById('grpop')!==wait)return;
    wait.remove();
  }
  const w = el.textContent, i = findWord(w), r = el.getBoundingClientRect(), d = document.createElement('div');
  d.id = 'grpop'; d.className = 'gr-pop';
  if (typeof E === 'undefined' || !E.length) d.innerHTML = `<p style="margin:0">Das Wörterbuch lädt noch …</p>`;
  else if (i == null) d.innerHTML = `<div class="hw">${H(w)}</div><p>Kein eigener Eintrag – vielleicht eine gebeugte Form.</p><a class="btn sm" href="#/" onclick="setTimeout(()=>{const q=document.getElementById('q');if(q){q.value=${H(JSON.stringify(w))};q.dispatchEvent(new Event('input'))}},60)">${icn('search')} Suchen</a>`;
  else {
    const e = E[i], g = typeof gloss === 'function' ? gloss(e) : '';
    const ar = e.ar ? `<span style="color:${typeof gcol === 'function' ? gcol(e.ar) : 'inherit'}">${H(e.ar)}</span> ` : '';
    d.innerHTML = `<div class="hw">${ar}${H(plainW ? plainW(e.w) : e.w)}<button class="gr-say" onclick="say(${i},this)" title="Anhören">${icn('volume-2')}</button></div>
      <div class="ps">${H((typeof POSL !== 'undefined' && POSL[e.ps]) || e.ps || '')}</div><p>${H(g || (typeof FULL !== 'undefined' && !FULL ? 'Bedeutung wird geladen …' : ''))}</p>
      <a class="btn sm primary" href="#/w/${encodeURIComponent(e.w)}">${icn('book-open')} Im Wörterbuch öffnen</a>`;
  }
  document.body.appendChild(d);
  const W = d.offsetWidth, left = Math.max(12, Math.min(window.scrollX + r.left + r.width / 2 - W / 2, window.scrollX + document.documentElement.clientWidth - W - 12));
  d.style.left = left + 'px'; d.style.top = (window.scrollY + r.bottom + 8) + 'px';
  icons();
}

/* ---------- results: local + Supabase ---------- */
const LKEY = 'gd_gram';
let unsavedState=null;
function store() {
  if(unsavedState)return structuredClone(unsavedState);
  try { return JSON.parse(localStorage.getItem(LKEY) || 'null') || {att:[]}; }
  catch { return {att:[]}; }
}
let bestCache = null;
function save(state) {
  bestCache = null;
  try { localStorage.setItem(LKEY, JSON.stringify(state)); unsavedState=null; }
  catch { unsavedState=structuredClone(state); if (window.toast) toast('Gerätespeicher voll. Bitte diese Seite geöffnet lassen und die Ergebnisse synchronisieren.'); }
}
const acct = () => window.ACCT && ACCT.user && ACCT.user();
let remote = null, remoteUser = null, noTable = false, syncError = false;
const attemptKey = a => a.aid || [a.ch,a.ex,a.at].join('|');
function attempts(history=false) {
  const user = acct();
  const local = store().att.filter(a => !a.uid || a.uid === user?.id);
  const rows = user && remoteUser === user.id && remote || [];
  const keys = new Set(rows.map(attemptKey));
  const old = new Set(rows.map(a => [a.ch,a.ex,a.at].join('|')));
  const combined = rows.concat(local.filter(a => !keys.has(attemptKey(a)) && (a.aid || !old.has([a.ch,a.ex,a.at].join('|')))));
  if (history || !window.LearnerJourney?.resetAt) return combined;
  const since=new Map();
  return combined.filter(a=>{
    if(!since.has(a.ch))since.set(a.ch,window.LearnerJourney.resetAt(chLevel(a.ch)));
    return a.at>since.get(a.ch);
  });
}
function best(ch, ex) {
  if (!bestCache) {
    bestCache = new Map();
    for (const attempt of attempts()) {
      const key = attempt.ch + '/' + attempt.ex, previous = bestCache.get(key);
      if (!previous || attempt.score / attempt.total > previous.score / previous.total) bestCache.set(key, attempt);
    }
  }
  return bestCache.get(ch + '/' + ex);
}
function record(attempt) {
  const state = store(), user = acct();
  Object.assign(attempt,{aid:crypto.randomUUID(),uid:user?.id||null,sent:false});
  state.att.push(attempt);
  // Retain pending uploads even when the completed device history is full.
  const completed = state.att.filter(a => a.sent).slice(-2000);
  state.att = completed.concat(state.att.filter(a => !a.sent));
  save(state); sync(); paintSyncStatus();
  notePlace(attempt.ch, 'ue-' + attempt.ex);
}
let syncing = null, retrySync = null;
function syncStatus() {
  const user = acct();
  const pending = store().att.filter(a => !a.sent && (!a.uid || a.uid === user?.id)).length;
  return pending ? (syncError ? 'Noch nicht synchronisiert. Ergebnisse bleiben auf diesem Gerät. ' : 'Ergebnisse werden synchronisiert … ') :
    syncError ? 'Ergebnisse konnten nicht aktualisiert werden. ' : '';
}
function paintSyncStatus() {
  const holder = V().querySelector('.gr-ch,.gr-top,#grpv');
  if (!holder) return;
  let notice = V().querySelector('.gr-sync');
  const text = syncStatus();
  if (!text || !acct()) { notice?.remove(); return; }
  if (!notice) { notice = document.createElement('p'); notice.className = 'gr-note gr-sync'; notice.style.display = 'block'; notice.setAttribute('role','status'); holder.prepend(notice); }
  notice.textContent = text;
  if (syncError) { const retry=document.createElement('button');retry.className='btn sm';retry.textContent='Erneut versuchen';retry.onclick=()=>{pull().then(()=>sync())};notice.append(retry); }
}
function sync() {
  if (syncing) return syncing;
  const user = acct();
  if (!user || !ACCT.api) return Promise.resolve();
  clearTimeout(retrySync);
  const state = store(), pending = state.att.filter(a => !a.sent && (!a.uid || a.uid === user.id));
  if (!pending.length) return Promise.resolve();
  for (const a of pending) { a.aid ||= crypto.randomUUID(); a.uid = user.id; }
  save(state);
  const batch = pending.slice(0,100);
  syncing = (async()=>{
    const token = await ACCT.token();
    if (acct()?.id !== user.id) return;
    await ACCT.api('/rest/v1/grammar_results?on_conflict=user_id,attempt_id', {
      method:'POST',token,headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},
      body:batch.map(a=>({user_id:user.id,attempt_id:a.aid,chapter:a.ch,exercise:a.ex,score:a.score,total:a.total,
        passed:a.passed,answers:a.ans||null,created_at:new Date(a.at).toISOString()}))
    });
    const ids=new Set(batch.map(a=>a.aid)), updated=store();
    for (const a of updated.att) if (a.uid===user.id && ids.has(a.aid)) a.sent=true;
    save(updated);
    if (acct()?.id === user.id) { syncError=false; await pull(); }
  })().catch(()=>{if (acct()?.id === user.id) syncError=true})
    .finally(()=>{
      syncing=null;paintSyncStatus();
      if (acct()?.id === user.id) retrySync=setTimeout(sync,syncError?15000:300);
    });
  return syncing;
}
async function pull() {
  const user = acct();
  if (!user || !ACCT.api) { remote=null;remoteUser=null;bestCache=null;return; }
  try {
    const rows=await ACCT.resultRows('&user_id=eq.'+user.id);
    if (acct()?.id !== user.id) return;
    remote=rows.map(r=>({aid:r.attempt_id,ch:r.chapter,ex:r.exercise,score:r.score,total:r.total,passed:r.passed,at:Date.parse(r.created_at),uid:user.id}));
    remoteUser=user.id;noTable=false;syncError=false;bestCache=null;
  } catch (e) { if (acct()?.id !== user.id) return; syncError=true;noTable=!!(e.status===404||e.code==='42P01'||e.code==='PGRST205'); }
  paintSyncStatus();
}
window.addEventListener('acct:in',()=>{remote=null;remoteUser=null;bestCache=null;noTable=false;pull().then(sync)});
window.addEventListener('acct:out',()=>{remote=null;remoteUser=null;bestCache=null;noTable=false;syncError=false;clearTimeout(retrySync)});
window.addEventListener('storage',event=>{if (event.key===LKEY) {bestCache=null;paintSyncStatus()}});
window.addEventListener('online',()=>pull().then(sync));
window.addEventListener('beforeunload',event=>{if(unsavedState){event.preventDefault();event.returnValue=''}});
function chapterProgress(c) {
  if (!c) return { passed: 0, total: 0 };
  const g = c.exercises.filter(x => x.graded !== false); let passed = 0;
  for (const x of g) { const b = best(c.n, x.id); if (b && b.score / b.total >= PASS) passed++; }
  return { passed, total: g.length };
}
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
function ring(p, size = 46) {
  const r = size / 2 - 4, C = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="5"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--ok)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dashoffset .6s"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-size="${size / 4}" font-weight="700" fill="var(--fg)" font-family="Inter,sans-serif">${p}%</text></svg>`;
}

/* ---------- where the learner stopped: shared with the apps (Supabase learner_places) ----------
   place = {ch, part, at, uid}: ch = chapter number, part = null | 'ue-<exercise>' | 'grs-<section>'. The newest
   `at` wins between this browser and the account; the database also refuses an older place arriving late. */
const PKEY = 'gd_place';
let placeRemote = null, placeRemoteUser = null, placeTimer = null, placeDirty = false;
const placeOk = p => !!p && Number.isInteger(p.ch) && Number.isFinite(p.at) && (p.part == null || /^(ue-[\w-]{1,40}|grs-[a-z])$/.test(p.part));
function placeLocal() { try { const p = JSON.parse(localStorage.getItem(PKEY) || 'null'); return placeOk(p) ? p : null; } catch { return null; } }
function placeSave(p) { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch {} }
function place() {
  const user = acct(), local = placeLocal();
  const mine = local && (local.uid || null) === (user?.id || null) ? local : null;
  const remote = user && placeRemoteUser === user.id && placeOk(placeRemote) ? placeRemote : null;
  return [mine, remote].filter(p => p && p.at > (window.LearnerJourney?.resetAt?.(chLevel(p.ch)) || 0)).sort((a, b) => b.at - a.at)[0] || null;
}
function notePlace(ch, part = null) {
  if (!Number.isInteger(ch) || !READY[ch] || isRef(ch)) return;
  const user = acct(), now = Date.now(), prev = place();
  if (part == null && prev && prev.ch === ch) part = prev.part ?? null;          // reopening the chapter keeps the exercise
  if (prev && prev.ch === ch && (prev.part ?? null) === part && now - prev.at < 60000) return;
  placeSave({ ch, part, at: now, uid: user?.id || null });
  window.LearnerJourney?.remember(ch, chLevel(ch), part);
  if (user) { placeDirty = true; clearTimeout(placeTimer); placeTimer = setTimeout(pushPlace, 2000); }
}
async function pushPlace() {
  const user = acct(), p = placeLocal();
  if (!user || !ACCT.api || !p || p.uid !== user.id || !placeDirty) return;
  placeDirty = false;
  try {
    const token = await ACCT.token(); if (acct()?.id !== user.id) return;
    await ACCT.api('/rest/v1/learner_places?on_conflict=user_id', { method: 'POST', token, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: { user_id: user.id, place: { ch: p.ch, part: p.part ?? null }, at: new Date(p.at).toISOString() } });
  } catch { if (acct()?.id === user.id) { placeDirty = true; clearTimeout(placeTimer); placeTimer = setTimeout(pushPlace, 30000); } }
}
async function pullPlace() {
  const user = acct(); if (!user || !ACCT.api) return;
  try {
    const token = await ACCT.token();
    const r = (await ACCT.api('/rest/v1/learner_places?select=place,at&user_id=eq.' + user.id, { token }))?.[0];
    if (acct()?.id !== user.id) return;
    placeRemote = r ? { ch: r.place?.ch, part: r.place?.part ?? null, at: Date.parse(r.at), uid: user.id } : null; placeRemoteUser = user.id;
    const local = placeLocal();   // a place from before signing in on this device, newer than the account's, becomes the account's
    if (local && !local.uid && (!placeOk(placeRemote) || local.at > placeRemote.at)) { placeSave({ ...local, uid: user.id }); placeDirty = true; pushPlace(); }
  } catch {}
}
const PLACE_SECTIONS = { 'grs-v': 'Verstehen', 'grs-b': 'Beispiele', 'grs-u': 'Üben', 'grs-s': 'Sprechen', 'grs-l': 'Wortliste', 'grs-k': 'Lernkarten', 'grs-t': 'Tipps', 'grs-m': 'Mehr üben' };
function placeCard(m) {
  const p = place(), info = p && chInfo(p.ch);
  if (!info || !READY[p.ch] || isRef(p.ch) || isV(p.ch) !== (m === 'v')) return '';
  const c = chapterSummary(p.ch), x = c && p.part && c.exercises.find(e => 'ue-' + e.id === p.part);
  const where = x ? exLabel(c, x) + ' · ' + x.title : PLACE_SECTIONS[p.part] || info.c[2] || '';
  const head = (m === 'v' ? (en() ? 'Topic ' : 'Thema ') + topicNo(p.ch) : (en() ? 'Chapter ' : 'Kapitel ') + gNo(p.ch)) + ': ' + info.c[1];
  return `<a class="gr-feat" data-place href="${hashOf(p.ch)}${p.part ? '/' + p.part : ''}"><span class="th" id="${m === 'v' ? 'vkfeat' : 'grfeat'}"></span><span><span class="gr-lv ${info.c[3]}">${info.c[3]}</span> <span class="gr-eyebrow" style="display:inline">${en() ? 'Continue' : 'Weitermachen'}</span><b>${H(head)}</b><p>${H(where)}</p></span></a>`;
}
// the Continue card on the home pages (konto.js): whichever course the place is in, newest from this browser or the account
async function homePlace(el) {
  if (!el) return;
  if (acct()) await pullPlace();
  const p = place(); if (!p || !el.isConnected) return;
  const m = isV(p.ch) ? 'v' : 'g', card = placeCard(m); if (!card) return;
  css(); el.innerHTML = card; featIcon(m);
}
function featIcon(m) { const t = $(m === 'v' ? 'vkfeat' : 'grfeat'); if (t) t.innerHTML = icn(m === 'v' ? 'book-a' : 'book-open-text'); icons(); }
function refreshPlaceCard(m) {
  if (location.hash !== '#/' + m && location.hash !== '#/' + m + '/') return;
  const card = placeCard(m), el = V().querySelector('.gr-feat,.gr-liv-place');
  if (!card || !el || el.outerHTML === card) return;
  el.outerHTML = card; featIcon(m);
}
window.addEventListener('acct:in', () => { placeRemote = null; placeRemoteUser = null; pullPlace().then(() => mode && refreshPlaceCard(mode)); });
window.addEventListener('acct:out', () => { placeRemote = null; placeRemoteUser = null; placeDirty = false; clearTimeout(placeTimer); });
window.addEventListener('online', () => pushPlace());
// back from the app or another tab: show where the learner is now
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && /^#\/[gv]\/?$/.test(location.hash)) pullPlace().then(() => refreshPlaceCard(location.hash[2])); });
// working in an exercise moves the place there (tap, click or keyboard)
for (const type of ['pointerdown', 'focusin']) document.addEventListener(type, e => { const ue = e.target.closest?.('.gr-ue'); if (ue && cur && ue.dataset.ex) notePlace(cur.n, 'ue-' + ue.dataset.ex); }, true);

/* ---------- overview: Grammatik (#/g) and Wortschatz (#/v) are separate sections ---------- */
let mode = 'g';                                         // 'g' Grammatik, 'v' Wortschatz
const isV = n => !!chInfo(n)?.g.vocab;
const hashOf = n => (isV(n) ? '#/v/' : '#/g/') + n;
const onCh = n => location.hash === hashOf(n) || location.hash.startsWith(hashOf(n) + '/');
const groupsOf = m => GROUPS.filter(g => !!g.vocab === (m === 'v'));
const readyOf = m => Object.keys(READY).map(Number).filter(n => isV(n) === (m === 'v'));
const filt = { g: { lv: '', q: '' }, v: { lv: '', q: '' } };
const TKEY = 'gd_toc';
function tocState() { try { return JSON.parse(localStorage.getItem(TKEY) || '{}') || {}; } catch (e) { return {}; } }
function tocSave(st) { try { localStorage.setItem(TKEY, JSON.stringify(st)); } catch (e) {} }
function exLabel(c, x) {
  if (!c.vocab) return 'Übung ' + (c.exercises.indexOf(x) + 1);
  const list = c.exercises.filter(e => !!e.more === !!x.more), k = list.indexOf(x) + 1;
  return x.more ? 'Extra ' + k : 'Übung ' + k;
}
function overview(m) {
  mode = m;
  const F = filt[m], gs = groupsOf(m), lv = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const all = gs.reduce((t, g) => t + (g.ref ? 0 : g.ch.length), 0), ready = readyOf(m).filter(n => !isRef(n)).length;
  const passedEx = new Set(attempts().filter(x => isV(x.ch) === (m === 'v') && x.score / x.total >= PASS).map(x => x.ch + '/' + x.ex)).size;
  const E = en(), T = m === 'v'
    ? { h: E ? 'Vocabulary' : 'Wortschatz', p: E ? 'The words for every level, sorted by topic, with pictures, sound, examples and exercises.' : 'Die Wörter für jedes Niveau, nach Themen geordnet – mit Bildern, Aussprache, Beispielsätzen und Übungen.', unit: E ? 'topics' : 'Themen', art: ART.vcover() }
    : { h: E ? 'Grammar' : 'Grammatik', p: E ? 'Every topic from A1 to C1, with pictures, examples to listen to and exercises that tell you at once what is right.' : 'Alle Themen von A1 bis C1 – mit Bildern, Beispielen zum Anhören und Übungen, die sofort sagen, was richtig ist.', unit: E ? 'chapters' : 'Kapitel', art: ART.cover() };
  V().innerHTML = `
  <section class="gr-top"><div><p class="gr-eyebrow">A1 · A2 · B1 · B2 · C1</p><h1>${T.h}</h1><p>${T.p}</p>
    <div class="gr-stats"><span class="gr-stat"><b>${all}</b>${T.unit}</span>${ready<all?`<span class="gr-stat"><b>${ready}</b>${E?'ready':'schon fertig'}</span>`:''}<a class="gr-stat" href="#/${m}/fortschritt" style="text-decoration:none"><b>${passedEx}</b>${E?'exercises passed':'Übungen bestanden'} →</a></div></div>
    <div class="gr-topart">${T.art}</div></section>
  ${m==='g' && allowed(1) && (!window.KONTO?.level?.() || KONTO.level()==='A1') ? livCards(false) : ''}
  ${placeCard(m) || (m === 'v' ? `<a class="gr-feat" href="#/v/201"><span class="th" id="vkfeat"></span><span><span class="gr-lv A1">A1</span> <span class="gr-eyebrow" style="display:inline">${en() ? 'Start here' : 'Hier anfangen'}</span><b>${en() ? 'Topic' : 'Thema'} 1: Person</b><p>${en() ? 'Words with pictures, sound and exercises. Turn any of them into flashcards with one tap.' : 'Themen für A1, A2, B1 und C1 – mit Wortliste, Bildern, Aussprache und Übungen. Wählen Sie Wörter aus und machen Sie daraus mit einem Klick Lernkarten.'}</p></span></a>`
    : allowed(1) && (!window.KONTO?.level?.() || KONTO.level()==='A1') ? '<div class="gr-liv-place"></div>' : `<a class="gr-feat" href="#/g/1"><span class="th" id="grfeat"></span><span><span class="gr-lv A1">A1</span> <span class="gr-eyebrow" style="display:inline">${en() ? 'Start here' : 'Hier anfangen'}</span><b>${en() ? 'Chapter' : 'Kapitel'} 1: Personalpronomen</b><p>Kapitel von A1 bis C1 – mit Erklärungen, Beispielen, Übungen, Sprechtraining und Spiel. Dazu Verblisten mit Trainer.</p></span></a>`)}
  <div class="gr-filter">${['', ...lv].map(l => `<button class="gr-chip${F.lv === l ? ' on' : ''}" data-lv="${l}">${l && !lvOpen(l) ? icn('lock') : ''}${l || (E ? 'All' : 'Alle')}</button>`).join('')}
    <input id="grq" placeholder="${m === 'v' ? (E ? 'Find a topic, e.g. Familie' : 'Thema suchen, z. B. Familie') : (E ? 'Find a topic, e.g. Perfekt' : 'Thema suchen, z. B. Perfekt')}" value="${H(F.q)}" autocomplete="off"></div>
  <div class="gr-tocbar"><b>${E ? 'Contents' : 'Inhalt'}</b><span class="spacer"></span><button class="btn sm" data-toc="open">${icn('chevrons-up-down')} ${E ? 'Open all' : 'Alles aufklappen'}</button><button class="btn sm" data-toc="close">${icn('chevrons-down-up')} ${E ? 'Close all' : 'Alles zuklappen'}</button></div>
  <div id="grlist"></div>`;
  list();
  V().querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { F.lv = b.dataset.lv; V().querySelectorAll('[data-lv]').forEach(x => x.classList.toggle('on', x === b)); list(); });
  $('grq').oninput = e => { F.q = e.target.value; list(); };
  icons();
}
// what a chapter contains – shown when its row is opened
function chapterSummary(n) {
  const info = chInfo(n), rows = LESSON_EXERCISES[n];
  return info && rows ? {n, title:info.c[1],level:info.c[3],vocab:!!info.g.vocab,
    exercises:rows.map(([id,title,flags])=>({id,title,more:!!(flags&1),graded:!(flags&2)}))} : null;
}
function contents(n) {
  const c = chapterSummary(n); if (!c) return `<p class="gr-clw">Inhalt wird geladen …</p>`;
  const h = hashOf(n), parts = c.vocab ? [['grs-l', 'Wortliste', 'list'], ...(practiceLevel(n) ? [['grs-k','Lernkarten','layers']] : []), ['grs-u', 'Übungen', 'pencil']] : [['grs-v', 'Verstehen', 'lightbulb'], ['grs-b', 'Beispiele', 'quote']];
  const ex = c.exercises.map(x => { const b = best(n, x.id), ok = b && b.score / b.total >= PASS;
    return `<a href="${h}/ue-${x.id}"><span class="k">${exLabel(c, x)}</span><span class="t">${H(x.title)}</span>${x.graded === false ? '<span class="pc">ohne Note</span>' : ok ? `<span class="ok">${icn('circle-check')}</span>` : b ? `<span class="pc">${pct(b.score, b.total)} %</span>` : ''}</a>`; }).join('');
  return `<div class="gr-cl">${parts.map(p => `<a href="${h}/${p[0]}">${icn(p[2])}<span class="t">${p[1]}</span></a>`).join('')}${ex}${c.vocab ? '' : `<a href="${h}/grs-s">${icn('mic')}<span class="t">Sprechen</span></a>`}</div>`;
}
function list() {
  const m = mode, F = filt[m], f = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), q = f(F.q.trim()), st = tocState(), searching = !!q || !!F.lv;
  let html = '';
  for (const g of groupsOf(m)) {
    const cs = g.ch.filter(c => (!F.lv || c[3] === F.lv) && (!q || f(c[1] + ' ' + c[2] + ' ' + g.t).includes(q)));
    if (!cs.length && (searching && !(g.soon && F.lv === g.lv))) continue;
    const gk = m + ':' + g.t, open = searching || (st[gk] != null ? st[gk] === 1 : !!g.open);
    const glv = g.lv || (g.ch.length && g.ch.every(c => c[3] === g.ch[0][3]) ? g.ch[0][3] : null);
    if (glv && !g.soon && !lvOpen(glv) && g.ch.every(c => !allowed(c[0]))) {
      html += `<div class="gr-acc locked" style="--h:${g.h}"><div class="gr-lockrow"><span class="badge">${icn('lock')}</span><span class="gr-gt">${H(g.t)}</span><span class="gr-lv ${glv}">${glv}</span>
        <small>${g.ch.length} ${g.vocab ? 'Themen' : 'Kapitel'} · ${KONTO.lvState(glv) === 'pending' ? (en() ? 'waiting for your teacher' : 'wartet auf Freischaltung') : (en() ? 'locked' : 'gesperrt')}</small>${lockBtn(glv)}</div></div>`;
      continue;
    }
    const done = g.ch.filter(c => READY[c[0]] && (p => p.total && p.passed === p.total)(chapterProgress(chapterSummary(c[0])))).length;
    const lvls = [...new Set(g.ch.map(c => c[3]))].filter(l => l !== 'Liste');
    html += `<details class="gr-acc" data-k="${H(gk)}" style="--h:${g.h}"${open ? ' open' : ''}><summary><span class="badge">${icn(g.ic)}</span><span class="gr-gt">${H(g.t)}</span>
      <span class="gr-gl">${lvls.map(l => `<span class="gr-lv ${l}">${l}</span>`).join('')}</span><small>${g.soon ? 'kommt bald' : `${g.ch.length} ${g.vocab ? 'Themen' : 'Kapitel'}${done ? ` · ${done} geschafft` : ''}`}</small><span class="chev">${icn('chevron-down')}</span></summary>
      <div class="gr-rows">${g.soon ? `<p class="gr-clw">Die Themen für ${g.lv} sind in Arbeit.</p>` : cs.map(c => {
        const n = c[0], summary = chapterSummary(n), ok = READY[n] && !!summary, pr = ok ? chapterProgress(summary) : null, all = pr && pr.total && pr.passed === pr.total, ck = 'c:' + n, copen = ok && st[ck] === 1;
        const body = `<span class="gr-num">${numLabel(n)}</span><span class="gr-ct"><b>${H(c[1])}</b><small>${H(c[2])}</small></span>${pr && pr.passed ? `<span class="gr-pp">${pr.passed}/${pr.total}</span>` : ''}${all ? `<span class="gr-done" title="Alle Übungen bestanden">${icn('circle-check')}</span>` : ''}<span class="gr-lv ${c[3]}">${c[3]}</span>`;
        if (!ok) return `<div class="gr-row soon"><div class="gr-card soon" title="Kommt bald">${body}</div></div>`;
        if (!allowed(n)) return `<div class="gr-row soon"><div class="gr-card soon" title="Ab Niveau ${c[3]}">${body}<span class="gr-pp">${icn('lock')} ${c[3]}</span></div></div>`;
        return `<div class="gr-row${copen ? ' open' : ''}" data-n="${n}"><a class="gr-card ready" href="${hashOf(n)}">${body}</a><button class="gr-exp" data-exp="${n}" aria-expanded="${copen}" title="Inhalt zeigen">${icn('chevron-down')}</button>
          <div class="gr-clbox"${copen ? '' : ' hidden'}>${copen ? contents(n) : ''}</div></div>`;
      }).join('')}</div></details>`;
  }
  if (!$('grlist')) return;
  $('grlist').innerHTML = html || `<p class="sub" style="margin:1rem 0">Kein Thema gefunden.</p>`;
  icons();
}
function tocAll(open) {
  const st = tocState();
  V().querySelectorAll('.gr-acc').forEach(d => { d.open = open; st[d.dataset.k] = open ? 1 : 0; });
  V().querySelectorAll('.gr-row[data-n]').forEach(r => { const n = +r.dataset.n; st['c:' + n] = open ? 1 : 0; rowOpen(r, open); });
  tocSave(st); icons();
}
function rowOpen(r, open) {
  const n = +r.dataset.n, box = r.querySelector('.gr-clbox'), b = r.querySelector('.gr-exp');
  r.classList.toggle('open', open); b.setAttribute('aria-expanded', open); box.hidden = !open;
  if (open) { box.innerHTML = contents(n); icons(); }
}

/* ---------- progress page ---------- */
async function progressView(m) {
  V().innerHTML = `<div class="row" style="margin-bottom:.6rem"><a class="btn sm" href="#/${m}">${icn('arrow-left')} ${m === 'v' ? 'Wortschatz' : 'Grammatik'}</a></div>
    <h1 class="page">Mein Fortschritt · ${m === 'v' ? 'Wortschatz' : 'Grammatik'}</h1><div id="grpv"><div class="loading"><div class="spin"></div>Ergebnisse werden geladen …</div></div>`;
  icons();
  await pull(); if (!location.hash.startsWith('#/' + m + '/fortschritt')) return;
  const me = acct(), at = attempts(), L = myLevel();
  const done = new Set(at.map(a => a.ch)), open = new Map();
  let rows = '';
  for (const n of readyOf(m).filter(n => !L || chLevel(n) === L || !LVS.includes(chLevel(n)))) {
    const c = chapterSummary(n); if (!c) continue;
    const name = `<a href="${hashOf(n)}"><b>${isV(n) ? 'Thema ' + topicNo(n) : isRef(n) ? 'Nachschlagen' : 'Kapitel ' + gNo(n)}</b> · ${H(c.title)}</a>`, graded = c.exercises.filter(x => x.graded !== false);
    // the exercises are listed once a chapter has a result; the others take one line each, folded away by level
    if (!done.has(n)) {
      open.set(c.level, [...open.get(c.level) || [], `<tr class="gr-ph"><td>${name}</td><td><small class="muted">${graded.length} Übungen</small></td></tr>`]);
      continue;
    }
    rows += `<tr class="gr-ph"><td colspan="5">${name} <span class="gr-lv ${c.level}">${c.level}</span></td></tr>`;
    for (const x of graded) {
      const mine = at.filter(a => a.ch === n && a.ex === x.id), b = best(n, x.id), last = mine[mine.length - 1];
      const p = b ? pct(b.score, b.total) : 0, ok = b && b.score / b.total >= PASS;
      rows += `<tr><td><a href="${hashOf(n)}/ue-${x.id}" style="color:inherit">${H(x.title)}</a></td>
        <td>${b ? `<div class="gr-bar"><i class="${ok ? '' : 'f'}" style="width:${p}%"></i></div><small>${p} % (${b.score}/${b.total})</small>` : '<small class="muted">noch nicht geübt</small>'}</td>
        <td class="hide-s">${mine.length}</td><td class="hide-s"><small>${last ? new Date(last.at).toLocaleDateString('de-DE') : '–'}</small></td>
        <td>${b ? (ok ? `<span class="gr-ueb pass">${icn('check')} bestanden</span>` : `<span class="gr-ueb fail">unter ${Math.round(PASS * 100)} %</span>`) : ''}</td></tr>`;
    }
  }
  $('grpv').innerHTML = `<p class="sub">${me ? 'Deine Ergebnisse werden in deinem Konto gespeichert und sind auf allen Geräten da.' : 'Du bist nicht angemeldet: Die Ergebnisse sind nur in diesem Browser gespeichert. Melde dich an, dann werden sie in deinem Konto gesichert.'}
    Bestanden ist eine Übung ab ${Math.round(PASS * 100)} % richtigen Antworten.${L ? ` Für deine Note zählen die ${m === 'v' ? 'Themen' : 'Kapitel'} auf deinem Niveau ${H(L)} (dazu die Aufgaben deiner Lehrkraft).` : ''}</p>
    ${!me && window.ACCT ? `<p><button class="btn primary" onclick="ACCT.open()">${icn('user-round')} Anmelden</button></p>` : ''}
    ${noTable && me ? `<p class="gr-note" style="display:block">Die Ergebnis-Tabelle ist noch nicht eingerichtet – die Ergebnisse bleiben vorerst in diesem Browser.</p>` : ''}
    ${rows ? `<div class="gr-tblw"><table class="gr-ptab"><thead><tr><th>Übung</th><th>Bestes Ergebnis</th><th class="hide-s">Versuche</th><th class="hide-s">Zuletzt</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
    ${[...open].map(([lv, list]) => `<details class="gr-popen"${open.size === 1 ? ' open' : ''}><summary><span class="gr-lv ${lv}">${lv}</span> Noch nicht geübt: ${list.length} ${m === 'v' ? 'Themen' : 'Kapitel'}</summary><table class="gr-ptab"><tbody>${list.join('')}</tbody></table></details>`).join('')}`;
  icons();
}

/* ---------- chapter ---------- */
let lessonEpoch = 0;
const b2PracticeVersion = '86f8435d47ae';
const b2Practice = n => n >= 281 && n <= 293;
/* Private film visual overlays arrive inside the protected lesson response (appended by tools/build-lesson-bundle.cjs).
   Without one, a film keeps its classic pictures. */
const filmVisuals = new Map();
const lessonLoads = new Map();
function clearLessons() {
  lessonFilm?.dispose();lessonFilm=null;
  window.C1_VOCAB?.leave();
  lessonEpoch++;
  filmVisuals.clear();
  lessonLoads.clear();
  for (const n of Object.keys(CH)) delete CH[n];
  helpMaps.clear(); helpLoads.clear();
  cur = null; curView = null;
}
window.addEventListener('acct:in', clearLessons);
window.addEventListener('acct:out', clearLessons);
const lessonsUrl = () => window.APP_CONFIG?.lessonsUrl || APP_CONFIG.supabaseUrl + '/functions/v1/lessons';
// The translations of one chapter's explanations, from the same protected function as the lesson ({ map: {German: text} }).
// null when there is none or it failed: the page then shows the German explanations.
const helpMaps = new Map(), helpLoads = new Map();
async function loadHelp(c, l) {
  if (!c || l === 'de' || !HL()?.eligible(c)) return null;
  const k = c.n + ':' + l, epoch = lessonEpoch;
  if (helpMaps.has(k)) return helpMaps.get(k);
  if (!helpLoads.has(k)) helpLoads.set(k, (async () => {
    try {
      const user = acct(), token = user ? await ACCT.token() : null;
      const r = await fetch(lessonsUrl() + '?chapter=' + encodeURIComponent(c.n) + '&help=' + encodeURIComponent(l), {
        headers: { apikey: APP_CONFIG.supabaseKey, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, cache: 'no-store' });
      const d = r.ok ? await r.json() : null, map = d && d.map && typeof d.map === 'object' ? d.map : null;
      if (epoch === lessonEpoch && map) helpMaps.set(k, map);
      return map;
    } catch (e) { return null; } finally { helpLoads.delete(k); }
  })());
  return helpLoads.get(k);
}
async function setHelpLang(l) {
  if (window.KONTO?.setHelpLang) KONTO.setHelpLang(l); else HL()?.store(l);
  const c = cur; if (!c || !HL()?.eligible(c)) return;
  if (l !== 'de') await loadHelp(c, l);
  if (cur !== c) return;
  const y = window.scrollY; render(c); window.scrollTo(0, y);
}
// Corrections of a lesson's text that came with its film (WERKSTATT entry with fix: true). They travel with the chapter's
// private cues ("k<n>-lesson|fix|-"), so no lesson text is in this repository: { text: [[old, new], …], wrong: [answer, …] }.
// A text is replaced only where it stands exactly like that, and an answer listed as wrong moves from the accepted ones to
// the known mistakes. Once the lesson source itself is corrected, nothing matches and nothing changes.
function fixLesson(c, fix) {
  const texts = new Map(fix.text || []), wrong = new Set(fix.wrong || []);
  (function walk(o) {
    for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { if (texts.has(v)) o[k] = texts.get(v); } else if (v && typeof v === 'object') walk(v); }
    if (!Array.isArray(o.ok)) return;
    const out = o.ok.filter(a => wrong.has(a)); if (!out.length || out.length === o.ok.length) return;
    o.ok = o.ok.filter(a => !wrong.has(a)); if (Array.isArray(o.bad)) o.bad = [...out, ...o.bad.filter(a => !wrong.has(a))];
  })(c);
  return c;
}
async function loadChapter(n) {
  // While APP_CONFIG.openAccess is on, signed-out visitors load lessons too (the function serves them without sign-in).
  const user = acct(), epoch = lessonEpoch, open = !!window.APP_CONFIG?.openAccess;
  if ((!user && !open) || !allowed(n)) throw new Error('Enrolment required');
  // Authorize every opening, including a previously loaded lesson, so a revoked level closes.
  if (lessonLoads.has(n)) return lessonLoads.get(n);
  const current = () => epoch === lessonEpoch && acct()?.id === user?.id && allowed(n);
  const loading = (async () => {
    // These newly authored open practice sets also supply the native B2 word
    // list and drills. Do not send account credentials to the static host.
    if (open && b2Practice(n)) {
      const response = await fetch('grammatik/wortlabor/b2/sets/' + n + '.json?v=' + b2PracticeVersion, {cache:'no-cache', credentials:'omit'});
      if (!current()) throw new Error('account changed');
      if (!response.ok) { delete CH[n]; throw new Error('Practice unavailable'); }
      const data = await response.json();
      if (!current()) throw new Error('account changed');
      if (data.id !== n || !Array.isArray(data.words) || data.words.length < 4) throw new Error('Invalid topic');
      return CH[n] = b2Topic(data);
    }
    const token = user ? await ACCT.token() : null;
    if (!current()) throw new Error('account changed');
    const response = await fetch(lessonsUrl() + '?chapter=' + encodeURIComponent(n), {
      headers: { apikey: APP_CONFIG.supabaseKey, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, cache: 'no-store',
    });
    if (!current()) throw new Error('account changed');
    if (!response.ok) {
      delete CH[n];
      const error = new Error(response.status === 401 || response.status === 403 ? 'Enrolment required' : 'Lesson unavailable');
      error.status = response.status; throw error;
    }
    const source = await response.text();
    if (!current()) throw new Error('account changed');
    if (CH[n]) return CH[n];
    const url = URL.createObjectURL(new Blob(['if (window.GRAM.lessonEpoch() === ' + epoch + ') {\n' + source + '\n}'], { type: 'text/javascript' }));
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script'); script.src = url;
        script.onload = () => { script.remove(); resolve(); };
        script.onerror = () => { script.remove(); reject(new Error('Lesson unavailable')); };
        // The script itself checks its captured epoch before registering any content.
        document.head.appendChild(script);
      });
    } finally { URL.revokeObjectURL(url); }
    if (!current()) { delete CH[n]; throw new Error('account changed'); }
    if (!CH[n]) throw new Error('Empty lesson');
    if (WERKSTATT[n]?.fix) {
      const cues = await Promise.race([filmAudio(n), new Promise(r => setTimeout(() => r(null), 4000))]);
      if (!current()) { delete CH[n]; throw new Error('account changed'); }
      try { fixLesson(CH[n], JSON.parse(cues[`k${n}-lesson|fix|-`].say)); } catch (e) { /* the lesson as it is */ }
    }
    return CH[n];
  })();
  lessonLoads.set(n, loading);
  try { return await loading; } finally { if (lessonLoads.get(n) === loading) lessonLoads.delete(n); }
}
/* "Video ansehen": the lesson as a narrated animation (grammatik/watch.js, loaded on first use) */
const WATCH_LEVELS = ['A1', 'B2', 'C1'];   // levels that have the video button; widen when more lessons are checked
// not in the pilot chapters: their animation is the chapter's film (the owner's choice)
const a1Film = c => c.level === 'A1' && !c.vocab && !isRef(c.n);
const a2Film = c => c.level === 'A2' && !c.vocab && A1B1_NO[c.n] >= 31 && A1B1_NO[c.n] <= 50;
const b1Film = c => c.level === 'B1' && !c.vocab && A1B1_NO[c.n] >= 51 && A1B1_NO[c.n] <= 85;
const englishFilm = c => a1Film(c) ? 'a1' : a2Film(c) ? 'a2' : b1Film(c) ? 'b1' : '';
const hasEarlierWatch = c => !c.vocab && !isRef(c.n) && WATCH_LEVELS.includes(c.level) && !!c.understand?.length && (c.level === 'A1' || !!c.film) && !WERKSTATT[c.n]?.hero && !c1Players.has(c);
const hasWatch = c => !englishFilm(c) && hasEarlierWatch(c);
const watchBtn = c => (hasWatch(c) ? `<button class="btn sm" data-watch="${c.n}">${icn('play')} ${c.film ? U('Animation ansehen') : U('Video ansehen')}</button>` : '');
/* Kapitel 57: the saw workshop, with Liv in 2D (grammatik/liv/werkstatt/) and in 3D (grammatik/werkstatt/). Neither holds
   lesson text: when a workshop is ready it asks this page, which loaded the chapter with the learner's enrolment, for the
   chapter's own sentences. */
// Interactive scenes that open in a full-screen frame from a lesson (they get the lesson's texts by message, see werkTexts).
const WERKSTATT = {
  // inline: opens in the page under its card (sized to fit a phone), not over the whole screen. audio: the scene's
  // lines and recordings come through the private film-audio route of the chapter (signed in, enrolled).
  1: { dorf: ['grammatik/dorf/index.html?v=4', 'Im Dorf – Personalpronomen'], inline: true, audio: true,
    btn: ['dorf', 'users', 'Im Dorf'], card: ['Im Dorf: ich, du, Sie …', 'Liv und ihre Nachbarn stellen sich vor – mit Ton. Danach fragt Liv dich.', [['dorf', 'Animation starten', 'play']]] },
  // the shared animation stage (grammatik/buehne/, docs/buehne.md): lines, boards and recordings come through the
  // chapter's private film-audio route, like Im Dorf
  5: { klammer: ['grammatik/klammer/index.html?v=18', 'Die Klammer-Werkstatt – Modalverben'], inline: true, audio: true, hero: true,
    btn: ['klammer', 'hammer', 'Klammer-Werkstatt'], card: ['Die Klammer-Werkstatt', 'Meister Anton zeigt mit Liv und Lena, wie die Satzklammer funktioniert – mit Ton und Bildern. Danach baust du selbst Sätze.', [['klammer', 'Animation starten', 'play']]] },
  17: { jagd: ['grammatik/jagd/index.html?v=18', 'Wer jagt wen? – Akkusativ'], inline: true, audio: true, hero: true,
    btn: ['jagd', 'users', 'Wer jagt wen?'], card: ['Wer jagt wen?', 'Max, ein Hund und ein Ball zeigen den Akkusativ – mit Ton. Danach lässt du die Tiere spielen: Sie machen genau, was dein Satz sagt.', [['jagd', 'Animation starten', 'play']]] },
  // the B2–C1 films (scene format v1, docs/scene-format.md), German and English only (langs): the frame opens in the
  // page's language when the film has it, else in German
  97: { konjunktiv: ['grammatik/konjunktiv/index.html?v=18', 'Wunschblasen am See – Konjunktiv II'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    btn: ['konjunktiv', 'users', 'Wunschblasen am See'], card: ['Wunschblasen am See', 'Die Fähre ist weg: Lena und Opa Sepp wünschen, bedauern und stellen sich vor – im Konjunktiv II, mit Ton. Danach übst du selbst.', [['konjunktiv', 'Animation starten', 'play']]] },
  99: { passiv: ['grammatik/passiv/index.html?v=18', 'Die Werkstatt der unsichtbaren Hände – Passiv'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    btn: ['passiv', 'hammer', 'Werkstatt der unsichtbaren Hände'], card: ['Die Werkstatt der unsichtbaren Hände', 'In Meister Antons Werkstatt arbeiten unsichtbare Hände: So funktioniert das Passiv – mit Ton. Danach übst du selbst.', [['passiv', 'Animation starten', 'play']]] },
  439: { futur2: ['grammatik/futur2/index.html?v=18', 'Lenas Umzug auf dem Zeitband – Futur II'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    opening: { poster: 'assets/film/k439/opening.webp', title: 'Der Umzugstag', text: 'Lena zieht um, und alle sind da. Nur Lena fehlt noch. Achte auf die Sätze mit „wird“ und „werden“.', seconds: 32,
      next: 'Lenas Umzug auf dem Zeitband', nextText: 'Dieselbe Werkstatt, jetzt Schritt für Schritt: vermuten, was passiert ist, und sagen, was bis Freitag fertig sein wird. Danach übst du selbst.' },
    btn: ['futur2', 'users', 'Lenas Umzug'], card: ['Lenas Umzug auf dem Zeitband', 'Lena zieht um: Vermutungen über Vergangenes und was bis Freitag fertig sein wird – im Futur II, mit Ton. Danach übst du selbst.', [['futur2', 'Animation starten', 'play']]] },
  // opening: a short film played before the hero scene, in a section of its own (openingHTML, mountOpening). Its file and
  // its words come with the chapter's private cues ("k<n>-opening|film|-" and "|data|-"), so none of it is in this repository.
  401: { huette: ['grammatik/huette/index.html?v=18', 'Regentag auf der Berghütte – Wunsch und Bedingung ohne wenn'], inline: true, audio: true, hero: true, langs: ['en'],
    opening: { poster: 'assets/film/k401/opening.webp', title: 'Der Weg zur Hütte', text: 'Opa Sepp und Lena geraten in den Regen. Achte darauf, womit ihre Sätze anfangen.', seconds: 21,
      next: 'Regentag auf der Berghütte', nextText: 'Dieselbe Hütte, jetzt Schritt für Schritt: warum das Verb vorn steht. Danach übst du selbst.' },
    btn: ['huette', 'users', 'Regentag auf der Berghütte'], card: ['Regentag auf der Berghütte', 'Opa Sepp und Lena sitzen im Regen auf der Hütte fest, und ihre Sätze fangen mit dem Verb an. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['huette', 'Animation starten', 'play']]] },
  407: { dorffest: ['grammatik/dorffest/index.html?v=18', 'Der Morgen nach dem Fest – auch und andere Fokuspartikeln'], inline: true, audio: true, hero: true, langs: ['en'],
    opening: { poster: 'assets/film/k407/opening.webp', title: 'Nach dem Dorffest', text: 'Frau Adler fragt, wie das Fest war. Achte darauf, wo die kleinen Wörter „auch“ und „sogar“ stehen.', seconds: 28,
      next: 'Der Morgen nach dem Fest', nextText: 'Dieselbe Wiese, jetzt Schritt für Schritt: wohin „auch“ und „sogar“ gehören. Danach übst du selbst.' },
    btn: ['dorffest', 'users', 'Der Morgen nach dem Fest'], card: ['Der Morgen nach dem Fest', 'Auf der Festwiese wird aufgeräumt, und Frau Adler sammelt Stimmen zum Fest. Dabei siehst du, wo kleine Wörter wie „auch“ stehen. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['dorffest', 'Animation starten', 'play']]] },
  408: { wartezimmer: ['grammatik/wartezimmer/index.html?v=18', 'Im Wartezimmer – Bekannt und neu im Satz'], inline: true, audio: true, hero: true, langs: ['en'],
    opening: { poster: 'assets/film/k408/opening.webp', title: 'Das Rezept', text: 'Frau Huber hat Husten, und Lenas Drucker macht, was er will. Achte darauf, wo „ein Rezept“ und „das Rezept“ stehen.', seconds: 19,
      next: 'Im Wartezimmer', nextText: 'Dieselbe Praxis, jetzt Schritt für Schritt: Bekanntes steht links, Neues rechts. Danach übst du selbst.' },
    btn: ['wartezimmer', 'users', 'Im Wartezimmer'], card: ['Im Wartezimmer', 'In Lenas Praxis wird der Satz zum Wartezimmer: Bekanntes sitzt links, Neues rechts an der Tür. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['wartezimmer', 'Animation starten', 'play']]] },
  410: { stadtlauf: ['grammatik/stadtlauf/index.html?v=18', 'Der Tag nach dem Stadtlauf – Konjunktiv II der Vergangenheit im Passiv'], inline: true, audio: true, hero: true, langs: ['en'],
    opening: { poster: 'assets/film/k410/opening.webp', title: 'Was ist schiefgelaufen?', text: 'Frau Adler will wissen, warum beim Stadtlauf so viel schiefging. Achte darauf, womit die Antworten von Herrn Berger und Anton enden.', seconds: 29,
      next: 'Der Tag nach dem Stadtlauf', nextText: 'Derselbe Marktplatz, jetzt Schritt für Schritt: wann „wäre“ steht und wann „hätte“. Danach übst du selbst.' },
    btn: ['stadtlauf', 'users', 'Der Tag nach dem Stadtlauf'], card: ['Der Tag nach dem Stadtlauf', 'Der Stadtlauf ist vorbei, und auf dem Marktplatz wird besprochen, was hätte anders laufen müssen. Dabei siehst du, wann „wäre“ und wann „hätte“ steht. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['stadtlauf', 'Animation starten', 'play']]] },
  412: { grillfest: ['grammatik/grillfest/index.html?v=18', 'Frau Huber bleibt dabei – selbst wenn und auch wenn'], inline: true, audio: true, hero: true, langs: ['en'],
    opening: { poster: 'assets/film/k412/opening.webp', title: 'Der große Schirm', text: 'Lena kommt zu spät, Herr Berger denkt an Regen, und Frau Huber grillt weiter. Achte auf die Sätze mit „selbst wenn“ und „auch wenn“.', seconds: 35,
      next: 'Frau Huber bleibt dabei', nextText: 'Derselbe Garten, jetzt Schritt für Schritt: Wie du mit „selbst wenn“ und „auch wenn“ widersprichst. Danach übst du selbst.' },
    btn: ['grillfest', 'users', 'Frau Huber bleibt dabei'], card: ['Frau Huber bleibt dabei', 'Beim Grillen hat Herr Berger viele gute Ideen, und Frau Huber bleibt bei ihrer Meinung. Dabei siehst du, wie „selbst wenn“ und „auch wenn“ funktionieren. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['grillfest', 'Animation starten', 'play']]] },
  // a whole lesson as one film in 3D, drawn in Blender (31 Dec 2026), with its ten rounds below it. Film, pictures, voices and
  // words are the chapter's private recordings (cues "k413-film|…"); fit: the frame is as tall as the lesson
  413: { uhrwerkstatt: ['grammatik/uhrwerkstatt/index.html?v=3', 'Die Uhrenwerkstatt – als dass und beinahe'], inline: true, audio: true, hero: true, fit: true, langs: ['en'],
    btn: ['uhrwerkstatt', 'users', 'Die Uhrenwerkstatt'], card: ['Die Uhrenwerkstatt', 'Opa Sepp bringt Meister Anton eine alte Standuhr, und beinahe geht etwas kaputt. Dabei siehst du, wie „als dass“, „fast“ und „beinahe“ funktionieren. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['uhrwerkstatt', 'Animation starten', 'play']]] },
  // the 3D cast (30 Dec 2026): no opening film, the storm's story starts in the scene itself
  414: { dorfwelle: ['grammatik/dorfwelle/index.html?v=1', 'Radio Dorfwelle – Passiv: früher, nur gedacht, berichtet'], inline: true, audio: true, hero: true, langs: ['en'],
    btn: ['dorfwelle', 'users', 'Radio Dorfwelle'], card: ['Radio Dorfwelle', 'Der Morgen nach dem Sturm: Frau Adler fragt Opa Sepp und Anton, was passiert ist. Dabei siehst du, wann „war“, „wäre“ und „sei“ vor „worden“ gehört. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['dorfwelle', 'Animation starten', 'play']]] },
  // An entry can also have only an opening: the film then stands alone under the title, and the chapter's own page follows.
  415: { gartenbahn: ['grammatik/gartenbahn/index.html?v=18', 'Die Gartenbahn – Modalpassiv'], inline: true, audio: true, hero: true, langs: ['en'],
    opening: { poster: 'assets/film/k415/opening.webp', title: 'Der traurige Zaun', text: 'Lena hat ihren ersten Garten, und ihr Zaun braucht dringend Farbe. Achte darauf, womit die Sätze enden.', seconds: 23,
      next: 'Die Gartenbahn', nextText: 'Derselbe Garten, jetzt Schritt für Schritt: Eine Lok und drei Wagen zeigen, wo die Verben stehen. Danach übst du selbst.' },
    btn: ['gartenbahn', 'users', 'Die Gartenbahn'], card: ['Die Gartenbahn', 'In Lenas Garten fährt eine kleine Bahn: Die Lok und ihre drei Wagen zeigen, wo die Verben im Satz stehen. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['gartenbahn', 'Animation starten', 'play']]] },
  482: { nominalstil: ['grammatik/nominalstil/index.html?v=19', 'Die Spalte ist zu schmal – Nominalstil'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    opening: { poster: 'assets/film/k482/opening.webp', title: 'Die erste Meldung', text: 'Lena schreibt ihre erste Meldung, und die passt nicht in die Spalte. Achte darauf, was am Ende aus dem Verb „saniert“ wird.', seconds: 31,
      next: 'Die Spalte ist zu schmal', nextText: 'Dieselbe Redaktion, jetzt Schritt für Schritt: wie aus Verben Nomen werden und aus Sätzen Satzteile. Danach übst du selbst.' },
    btn: ['nominalstil', 'users', 'Die Spalte ist zu schmal'], card: ['Die Spalte ist zu schmal', 'In der Redaktion faltet Frau Adlers Rotstift Verben zu Nomen, bis die Meldungen in die Spalte passen – mit Ton. Danach übst du selbst.', [['nominalstil', 'Animation starten', 'play']]] },
  86: { satzklammer: ['grammatik/satzklammer/index.html?v=18', 'Zwei Klammern, ein Satz – Satzklammer im Hauptsatz'], inline: true, audio: true, hero: true, langs: ['en'],
    btn: ['satzklammer', 'users', 'Zwei Klammern, ein Satz'], card: ['Zwei Klammern, ein Satz', 'Frau Huber und Opa Sepp hängen Sätze auf die Wäscheleine: Zwei Klammern zeigen, wo die Teile des Verbs stehen. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['satzklammer', 'Animation starten', 'play']]] },
  87: { konnektoren: ['grammatik/konnektoren/index.html?v=18', 'Sturm am Bahnhof – Konnektoren'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    btn: ['konnektoren', 'users', 'Sturm am Bahnhof'], card: ['Sturm am Bahnhof', 'Eine Sturmnacht am Bahnhof: Kleine Züge aus Wörtern zeigen, wohin das Verb nach weil, deshalb und aber fährt. Mit Ton. Danach übst du selbst.', [['konnektoren', 'Animation starten', 'play']]] },
  151: { leuchtturm: ['grammatik/leuchtturm/index.html?v=18', 'Abend am Leuchtturm – Temporale Nebensätze'], inline: true, audio: true, hero: true, langs: ['en'],
    btn: ['leuchtturm', 'users', 'Abend am Leuchtturm'], card: ['Abend am Leuchtturm', 'Am See zeigt ein Zeitband, wie zwei Ereignisse zusammenhängen. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['leuchtturm', 'Animation starten', 'play']]] },
  165: { cafe: ['grammatik/cafe/index.html?v=18', 'Im Café – Orts- und Richtungsangaben'], inline: true, audio: true, hero: true, langs: ['en'],
    btn: ['cafe', 'users', 'Im Café'], card: ['Im Café', 'Beim Einrichten des Cafés zeigt sich der Unterschied zwischen Ort und Richtung. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['cafe', 'Animation starten', 'play']]] },
  88: { objekte: ['grammatik/objekte/index.html?v=18', 'Antons Leihladen – Position von Dativ- und Akkusativobjekt'], inline: true, audio: true, hero: true, langs: ['en'],
    btn: ['objekte', 'users', 'Antons Leihladen'], card: ['Antons Leihladen', 'Anton verleiht Werkzeug, und auf seinem Tresen liegen Sätze: Das Verb ist ein Magnet, Pronomen aus Eisen springen zu ihm, Nomen aus Holz kommen später. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['objekte', 'Animation starten', 'play']]] },
  89: { angaben: ['grammatik/angaben/index.html?v=18', 'Der Abend vor der Prüfung – Angaben in der Satzmitte'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    btn: ['angaben', 'users', 'Der Abend vor der Prüfung'], card: ['Der Abend vor der Prüfung', 'Lena lernt für ihre Prüfung, Frau Adler hilft: Ein Regal mit vier Fächern ordnet die Angaben – wann, warum, wie, wo. Mit Ton. Danach übst du selbst.', [['angaben', 'Animation starten', 'play']]] },
  90: { begleiter: ['grammatik/begleiter/index.html?v=18', 'Das Schachfest – Enge Begleiter des Verbs'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    btn: ['begleiter', 'users', 'Das Schachfest'], card: ['Das Schachfest', 'Beim Schachfest im Dorf hält jedes Verb seinem engsten Begleiter einen Stuhl frei – ganz am Ende des Satzes. Mit Ton. Danach übst du selbst.', [['begleiter', 'Animation starten', 'play']]] },
  91: { negation: ['grammatik/negation/index.html?v=18', 'Montagmorgen im Büro – Satznegation und Teilnegation'], inline: true, audio: true, hero: true, langs: ['de', 'en'],
    btn: ['negation', 'users', 'Montagmorgen im Büro'], card: ['Montagmorgen im Büro', 'Am Wochenplan zeigen Frau Huber und Herr Berger, wo nicht steht: vor dem ganzen Rest oder direkt vor einem Teil. Mit Ton. Danach übst du selbst.', [['negation', 'Animation starten', 'play']]] },
  // fix: corrections of the lesson's text come with the film's private cues (fixLesson)
  176: { tandem: ['grammatik/tandem/index.html?v=18', 'Mit dem Tandem am Fluss – Wo ein Komma steht und wo nicht'], inline: true, audio: true, hero: true, langs: ['en'], fix: true,
    btn: ['tandem', 'users', 'Mit dem Tandem am Fluss'], card: ['Mit dem Tandem am Fluss', 'Frau Huber und Anton machen eine Radtour, und der Satz wird zum Radweg: Schilder zeigen, wo ein Komma steht und wo nicht. Erklärt auf Englisch, mit Ton. Danach übst du selbst.', [['tandem', 'Animation starten', 'play']]] },
  57: { liv: ['grammatik/liv/werkstatt/index.html?v=1', 'Trennbar-Werkstatt mit Liv'], '3d': ['grammatik/werkstatt/index.html?v=3', 'Trennbar-Werkstatt 3D'],
    btn: ['liv', 'hammer', 'Werkstatt mit Liv'], card: ['Die Säge zeigt es', 'Trennbare Verben lassen sich zersägen, untrennbare nicht. Sieh Liv zu oder säge selbst – mit Ton.', [['liv', 'Werkstatt mit Liv', 'hammer'], ['3d', '3D-Werkstatt']]] },
  94: { wand: ['grammatik/zauberstab/index.html?v=2', 'Wunschzauber mit Liv'], exercises: true, vrm: true,
    btn: ['wand', 'wand-sparkles', 'Zauberstab'], card: ['Wünsch dir was!', 'Liv hat einen Zauberstab. Jeder Wunsch braucht den Konjunktiv II – schwing den Stab zum richtigen Wort, mit Ton.', [['wand', 'Zauberstab schwingen', 'wand-sparkles']]] },
};
/* B2 films on the shared page */
// grammatik/filme/: [chapter, title of its film]. English only so far; every chapter's film stands at the top of its page.
for (const [n, title] of [
  [94, 'Der würde-Bus'],
  [95, 'Was alles hätte sein können'],
  [96, 'Die erste Woche in der Redaktion'],
  [98, 'Die Generalprobe'],
  [100, 'Die Nacht vor der Eröffnung'],
  [105, 'Auf dem Flohmarkt'],
  [109, 'Wo oder wohin?'],
  [110, 'Zentrale an Lena'],
  [111, 'Onkel Ferdis Bootshaus'],
  [112, 'Opa wird achtzig'],
  [113, 'Fünfzig Jahre zu spät'],
  [114, 'Lampenfieber'],
  [116, 'Eine Fahrt mit der Bimmelbahn'],
  [120, 'Das Radio schweigt'],
  [122, 'Radio Dorfwelle'],
  [123, 'Das Pokalfinale'],
  [124, 'Der Backwettbewerb'],
  [125, 'Der Fall der zerbrochenen Tasse'],
  [126, 'Wie war das damals?'],
  [127, 'Ein Ballon auf der Dorfwiese'],
  [128, 'Madame Adeles Kristallkugel'],
  [130, 'Eine Woche mit der Katze'],
  [131, 'Die Dorfdetektive'],
  [133, 'Opa wird achtzig: lassen'],
  [134, 'Nach der Party'],
  [136, 'Der Wind auf dem Markt'],
  [137, 'Es war einmal'],
  [138, 'Im Fundbüro'],
  [139, 'Sprechstunde'],
  [140, 'Der Hochzeitszug'],
  [141, 'Der erste Abend auf dem Campingplatz'],
  [142, 'Die Seilbahn macht auf'],
  [143, 'Frühstück in der Pension Möwe'],
  [144, 'Die Requisitenliste'],
  [146, 'Das Rennen am Kirchberg'],
  [147, 'Ein Morgen im Zoo'],
  [148, 'Neues aus dem Friseursalon'],
  [149, 'Der Kratzer'],
  [152, 'Gegenwind'],
  [153, 'Offene Bühne'],
  [154, 'Zwei Männer, zwei Zelte'],
  [155, 'Die Werkstatt des Erfinders'],
  [156, 'Der erste Walzer'],
  [157, 'Morgen ist Hochzeit'],
  [158, 'Zirkus im Dorf'],
  [159, 'Wer ist wer auf dem Maskenball?'],
  [160, 'Die erste Stunde in der Hundeschule'],
  [161, 'Zu spät auf dem Dach'],
  [162, 'Kein Cappuccino im Freibad'],
  [163, 'Nirgends ein Schlüssel'],
  [164, 'Wer trinkt Lenas Kaffee?'],
  [166, 'Es summt im Lavendel'],
  [167, 'Elternabend in der 7b'],
  [169, 'Die Insel mit dem Leuchtturm'],
  [170, 'Im Synchronstudio'],
]) WERKSTATT[n] = { ...WERKSTATT[n], film: [`grammatik/filme/index.html?v=1875&film=${n}`, title], inline: true, audio: true, hero: true, langs: ['en'],
  btn: ['film', 'users', title], card: [title, '', [['film', 'Animation starten', 'play']]], ...(WERKSTATT[n] ? { extra: WERKSTATT[n].btn } : {}) };   // extra: the chapter's earlier scene keeps its button
for (const n of [127, 156, 166, 167]) WERKSTATT[n].fix = true;      // the film's cues bring corrections of the lesson's text (fixLesson)
/* end of the B2 films */
// C1 uses the signed lesson itself as the publication switch. An absent or older recording
// must leave the existing chapter, illustration and watch controls in place.
const c1Films = new Set([
  417, 418, 419, 426, 427, 428, 429, 430, 431, 432, 437, 440, 441, 443, 445, 446, 449, 453, 456,
  457, 461, 463, 464, 465, 466, 467, 468, 471, 472, 473, 475, 479, 483, 484, 485, 486, 487, 488,
]);
const c1Players = new WeakMap();
// Two films on one page: the chapter's 3D film stands first, the film above stays below it. Its own recordings are its
// publication switch, too (cues of the chapter's manifest under a key of its own).
const C1_3D = {
  417: { key: 'k417r', page: 'grammatik/reparaturcafe/index.html?v=1', title: 'Im Reparaturcafé, in 3D', text: 'Anton und Herr Berger reparieren Fahrräder und zeigen dir dabei die Grammatik. Danach übst du selbst.',
    other: 'Im Reparaturcafé, gezeichnet', otherText: 'Dieselbe Grammatik in einer zweiten Animation, mit eigenen Übungen.' },
};
const c1Twice = new WeakSet();
function prepareC1(c, audio) {
  c1Players.delete(c); c1Twice.delete(c);
  if (c.vocab || c.level !== 'C1' || !c1Films.has(c.n) || WERKSTATT[c.n]) return;
  const prefix = 'k' + c.n + '-en-long|';
  try {
    const film = JSON.parse(audio?.[prefix + 'data|-']?.say || 'null');
    if (film?.format !== 'c1-rive-v1' || film.id !== c.n || !film.lines || !film.labels) return;
    const entries = Object.entries(film.lines);
    if (!entries.length || !entries.every(([id, line]) => audio[prefix + id + '|' + line.who]?.url)) return;
  } catch { return; }
  const page = c.n === 417 ? 'repair' : 'index';
  c1Players.set(c, { film: [`grammatik/c1/${page}.html?v=4&chapter=${c.n}`, c.title],
    hero: true, inline: true, audio: true, langs: ['en'], btn: ['film'] });
  if (C1_3D[c.n] && audio[C1_3D[c.n].key + '-en-long|data|-']?.say) c1Twice.add(c);
}

// The grammar speaking trainer (grammatik/sprechen/, docs/speak-trainer.md): Liv talks with the learner about the
// chapter. Only the founder and people with one of the founder's access codes see it; the Worker decides (/speak/access)
// and checks every turn again.
const SPEAK = { 5: 'grammatik/sprechen/index.html?v=3&ch=5' };
let speakAccess = null;
const speakReset = () => { speakAccess = null; if (cur) mountSpeak(cur); };
window.addEventListener('acct:in', speakReset); window.addEventListener('acct:out', speakReset); window.addEventListener('speak:access', speakReset);
function canSpeak() {
  if (!acct() || !window.APP_CONFIG?.workerUrl) return Promise.resolve(null);
  return speakAccess || (speakAccess = (async () => {
    const r = await fetch(APP_CONFIG.workerUrl + '/speak/access', { headers: { Authorization: 'Bearer ' + await ACCT.token() }, cache: 'no-store' });
    return r.ok ? r.json() : null;
  })().catch(() => { speakAccess = null; return null; }));
}
// Liv as a tutor in every A1 lesson (mit-liv/live-call.mjs), for everybody with an account. Who hears which voice and who
// may talk is decided by the voice service, which checks each call itself. The address ?liv=call opens her at once.
async function livVoice() {
  const C = window.APP_CONFIG, open = new URLSearchParams(location.search).get('liv') === 'call';
  if (C?.livLocal) return { open, supabaseUrl: C.livLocal, supabaseKey: 'local' };   // the service on the owner's Mac
  if (!C?.livUrl) return null;
  return { open, livUrl: C.livUrl, workerUrl: C.workerUrl, supabaseUrl: C.supabaseUrl, supabaseKey: C.supabaseKey, account: window.ACCT };
}
// Chapter 1 has a player and recordings of its own. The boards of its film, which Liv may show, come from the film itself.
async function livBoards(n) {
  const tag = 'a1-k'+n+'-en-long|', cues = await filmAudio(n,'a1'), data = cues?.[tag+'data|-'];
  return data ? { film:JSON.parse(data.say), lines:Object.fromEntries(Object.entries(cues).filter(([id]) => id.startsWith(tag)).map(([id,cue]) => [id.split('|')[1],cue])) } : null;
}
async function mountSpeak(c) {
  const host = document.querySelector(`[data-speak-host="${c.n}"]`); if (!host || !SPEAK[c.n]) return;
  const a = await canSpeak();
  if (!host.isConnected) return;
  if (!a || !a.access || !(a.chapters || []).includes(c.n)) { host.replaceChildren(); return; }
  if (host.firstChild) return;
  host.innerHTML = `<div class="gr-cream" style="display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin:0 0 1rem"><div style="flex:1;min-width:14rem"><b>Mit Liv sprechen</b> <small style="color:var(--mut);border:1px solid currentColor;border-radius:99px;padding:0 .45em;font-size:.72rem;vertical-align:.1em">Beta</small><br><span style="color:var(--mut)">Liv fragt, du antwortest laut. Sie hilft dir, wenn etwas noch nicht stimmt.</span></div><button class="btn sm primary" data-speak-open>${icn('mic')} Gespräch starten</button></div>`;
  icons();
  host.querySelector('[data-speak-open]').onclick = () => {
    if (host.querySelector('iframe')) return;
    const f = document.createElement('iframe'); f.title = 'Mit Liv sprechen'; f.src = SPEAK[c.n]; f.allow = 'autoplay; microphone; fullscreen';
    // as tall as the screen between the site's header and the phone's bottom bar, like the pilots' scenes
    const room = (window.visualViewport ? visualViewport.height : innerHeight) - topBar() - bottomBar() - 16;
    f.style.cssText = `display:block;width:100%;height:${Math.round(Math.max(420, Math.min(760, room)))}px;border:0;border-radius:1rem;margin:0 0 1rem;background:#f4efe4`;
    const onMsg = e => {
      if (e.source !== f.contentWindow || e.origin !== location.origin) return;
      if (e.data?.type === 'werkstatt-close') { removeEventListener('message', onMsg); f.remove(); }
      else if (e.data?.type === 'werkstatt-max') { f.classList.toggle('werk-max', !!e.data.on); document.documentElement.style.overflow = e.data.on ? 'hidden' : ''; }
    };
    addEventListener('message', onMsg); host.append(f);
    scrollTo({ top: scrollY + f.getBoundingClientRect().top - topBar() - 8, behavior: 'smooth' });
  };
}
// Scenes marked vrm open with the 3D Liv first: her model (about 1.5 MB) downloads while the learner reads the lesson, so
// the scene takes it from the browser's cache. Not on a data-saving or 2G connection.
let livWarm = false;
function warmLiv(film) {
  const cn = navigator.connection; if (livWarm || !window.DK_LIV_MODEL || (cn && (cn.saveData || /2g/.test(cn.effectiveType || '')))) return;
  livWarm = true; const go = () => fetch(window.DK_LIV_MODEL, { priority: 'low' }).then(r => r.arrayBuffer()).catch(() => { livWarm = false; });
  const soon = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 4000 }) : go()), 2500);
  if (film) window.addEventListener('film:playable', soon, { once: true }); else soon();      // the chapter's film comes first
}
const livVersion = () => (/[?&]v=([a-z0-9]{1,20})/.exec(window.DK_LIV_MODEL || '') || [])[1];
const werkBtn = c => { const w = WERKSTATT[c.n], b = w && (w.hero ? w.extra : w.btn); if (w && w.vrm && !c.vocab) warmLiv(!!w.hero); return b && !c.vocab ? `<button class="btn sm" data-werkstatt="${c.n}" data-werk="${b[0]}">${icn(b[1])} ${U(b[2])}</button>` : ''; };
const werkCard = c => { const w = WERKSTATT[c.n]; return w?.card && !c.vocab ? `<div class="gr-cream" style="display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin:0 0 1rem"><div style="flex:1;min-width:14rem"><b>${U(w.card[0])}</b><br><span style="color:var(--mut)">${U(w.card[1])}</span></div>${w.card[2].map(([k, t, i]) => `<button class="btn sm" data-werkstatt="${c.n}" data-werk="${k}">${i ? icn(i) + ' ' : ''}${U(t)}</button>`).join('')}</div>${w.inline ? `<div data-werk-host="${c.n}"></div>` : ''}` : ''; };
function werkTexts(c) {
  const out = [], walk = x => { if (out.length > 4000) return; if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  walk(c.understand); walk(c.examples); walk(c.speak); if (WERKSTATT[c.n]?.exercises) walk(c.exercises); return out;
}
// An inline scene: a frame under its card, as tall as the scene asks (werkstatt-height), closed by the scene's ✕.
// When it is ready it gets the chapter's private lines and signed audio links (or null: not signed in / not enrolled).
function openInline(n, w) {
  const host = document.querySelector(`[data-werk-host="${n}"]`); if (!host) return false;
  if (host.firstChild) { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return true; }
  const f = document.createElement('iframe'); f.title = w[1]; f.src = w[0]; f.allow = 'autoplay; fullscreen; microphone';
  f.style.cssText = 'display:block;width:100%;height:min(80vh,560px);border:0;border-radius:1rem;margin:0 0 1rem;background:#f4efe4';
  sceneFrameMessages(n, f, () => f.remove()); host.append(f); f.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true;
}
// A scene marked hero is the chapter's main picture: it loads at the top of the page, under a slim title, and fills
// the rest of the screen (no scrolling needed to see it whole on a phone). The rest of the chapter follows below.
const heroOf = c => !!englishFilm(c) || c1Players.has(c) || !!(WERKSTATT[c.n]?.hero && !c.vocab);
function topBar() {         // measure the complete sticky header, even when its navigation wraps
  const header = document.querySelector('header'); if (!header) return 0;
  const position = getComputedStyle(header).position, r = header.getBoundingClientRect();
  return /^(sticky|fixed)$/.test(position) && r.top <= 1 ? Math.max(0, r.bottom) : 0;
}
function bottomBar() {      // mobile navigation is fixed below the lesson
  const nav = document.querySelector('nav.tabs'); if (!nav || getComputedStyle(nav).position !== 'fixed') return 0;
  const r = nav.getBoundingClientRect(); return r.top > innerHeight / 2 ? Math.max(0, innerHeight - r.top) : 0;
}
function focusHero(f) {
  const focus = () => {
    if (!f.isConnected || f.classList.contains('werk-max')) return;
    const r = f.getBoundingClientRect(), top = topBar() + 6;
    if (Math.abs(r.top - top) > 2) scrollTo({ top: scrollY + r.top - top, behavior: 'instant' });
  };
  // A focused button inside an iframe can scroll the parent after the click message arrives.
  requestAnimationFrame(() => requestAnimationFrame(focus));
  setTimeout(focus, 180);
}
function sceneFrameMessages(n, f, onClose, fitHeight) {   // the protocol of a scene frame: its lines, full screen, height, close
  let preview, closePreview, disposed = false;
  const onMsg = async e => {
    if (e.source !== f.contentWindow || e.origin !== location.origin) return;
    const d = e.data || {};
    if (d.type === 'werkstatt-ready') {
      const edition = f.dataset.filmEdition || '', source = f.src;
      const audio = await Promise.race([filmAudio(n, edition), new Promise(r => setTimeout(() => r(null), edition ? 15000 : 6000))]);
      if (disposed || !f.isConnected || f.src !== source) return;
      f.contentWindow?.postMessage({ type: 'werkstatt-audio', audio }, location.origin);
      // Optional second film. Use the existing signed list and load the player only on a tap.
      const cue = edition === 'a1' && f.dataset.hero && audio?.['k' + n + '-blender|film|-'];
      if (!cue || preview || !Number.isFinite(cue.seconds) || cue.seconds <= 0) return;
      let parts;
      try {
        const url = new URL(cue.url), info = JSON.parse(cue.say);
        if (url.origin !== new URL(APP_CONFIG.workerUrl).origin || url.pathname !== '/film-audio/clip' ||
            !url.searchParams.get('k')?.startsWith('k' + n + '/') || info.v !== 1 || !Array.isArray(info.parts) ||
            !info.parts.length || !info.parts.every(([at, bytes], i) => Number.isFinite(at) && at < cue.seconds &&
              (i ? at > info.parts[i - 1][0] : at === 0) && Number.isSafeInteger(bytes) && bytes > 0)) return;
        parts = info.parts;
      } catch { return; }
      preview = document.createElement('button');
      preview.type = 'button'; preview.className = 'btn sm'; preview.dataset.extraFilm = '3d';
      preview.textContent = uiLang === 'en' ? 'Watch the 3D preview' : '3D-Vorschau ansehen';
      preview.setAttribute('aria-haspopup', 'dialog');
      preview.onclick = async () => {
        preview.disabled = true;
        try {
          const { openPreview } = await import(new URL('grammatik/a1/extra-film.js?v=2', document.baseURI).href);
          if (disposed || !preview.isConnected || f.src !== source) return;
          for (const frame of f.parentNode.querySelectorAll('iframe')) pauseFrame(frame);
          const from = /^preview\.(\d{1,4})$/.exec(new URLSearchParams(location.search).get('spot') || '')?.[1];
          closePreview = openPreview(cue, parts, uiLang === 'en', { from: Number(from) || 0,
            feedback: CH[n]?.level === 'A1' && (async time => {
              const m = await feedbackModule();
              m.openFeedback(document, { ...feedbackAt(n), build:appBuild(), area:'preview3d', section:'3D preview',
                item:Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0'), time,
                spot:'preview.' + Math.floor(time), version:'a1-3d-preview' }, window.APP_CONFIG);
            }) });
        } catch {
          preview.textContent = uiLang === 'en' ? 'Try the 3D preview again' : '3D-Vorschau erneut laden';
        } finally { preview.disabled = false; }
      };
      f.after(preview);
      if (/^preview\./.test(new URLSearchParams(location.search).get('spot') || '')) preview.click();
    }
    else if (d.type === 'werkstatt-playable') window.dispatchEvent(new Event('film:playable'));
    else if (d.type === 'werkstatt-max') { f.classList.toggle('werk-max', !!d.on); document.documentElement.style.overflow = d.on ? 'hidden' : ''; }
    else if (d.type === 'werkstatt-height' && fitHeight && Number.isFinite(d.h)) fitHeight(d.h);
    else if (d.type === 'werkstatt-height' && d.h > 100 && !f.dataset.hero) f.style.height = Math.min(4000, Math.ceil(d.h)) + 'px';
    else if (d.type === 'werkstatt-focus' && f.dataset.hero) { document.querySelector('[data-opening]')?.pauseOpening?.(); focusHero(f); }   // one film at a time
    else if (d.type === 'werkstatt-close' && onClose) { dispose(); onClose(); }
  };
  addEventListener('message', onMsg);
  function dispose() {
    disposed = true;
    removeEventListener('message', onMsg);
    closePreview?.();
    preview?.remove();
  }
  return dispose;
}
/* ---------- the opening film: a short video before the hero scene, or alone before the chapter ---------- */
const openingOf = c => (!c.vocab && WERKSTATT[c.n]?.opening) || null;
const partHead = (no, label, title, text) => `<div class="gr-parthead">${no ? `<span class="gr-partno" aria-hidden="true">${no}</span>` : ''}<div><p class="gr-eyebrow">${U(label)}</p><h2>${U(title)}</h2><p>${U(text)}</p></div></div>`;
const openingHTML = (c, guided=false) => { const o = openingOf(c); return !o ? '' : `<section class="gr-open" data-opening="${c.n}" aria-label="${H(U(o.title))}">${guided ? '' : partHead(o.next ? 1 : 0, 'Zuerst ansehen', o.title, o.text)}
    <div class="gr-open-screen"><video tabindex="0" playsinline webkit-playsinline preload="none" poster="${o.poster}" controlslist="nodownload" aria-label="${H(U(o.title))}"></video>
      <p class="gr-open-cap" lang="de" aria-hidden="true"></p>
      <button type="button" class="gr-open-play" data-open-play><span class="gr-open-disc">${icn('play')}</span><span class="gr-open-label">${guided && en() ? 'Watch short film' : U('Film ansehen')} · ${o.seconds} s</span></button>
      <div class="gr-open-end" hidden><button type="button" class="btn primary" data-open-next>${icn(guided?'arrow-right':'arrow-down')} ${guided && en() ? 'Go to animation' : U(guided || o.next ? 'Weiter zur Animation' : 'Weiter zum Kapitel')}</button><button type="button" class="btn" data-open-again>${icn('rotate-ccw')} ${guided && en() ? 'Replay' : U('Noch einmal')}</button></div></div>
    </section>${o.next && !guided ? `
   ${partHead(2, 'Danach: Animation mit Übungen', o.next, o.nextText)}` : ''}`; };
// The recording is fetched whole and played from memory: the private route serves signed links to sound clips, and a phone
// needs either byte ranges with the right type or the whole file. It starts loading with the page (not when the reader
// saves data), so the tap that starts it can also start its sound.
function mountOpening(c) {
  const box = document.querySelector(`[data-opening="${c.n}"]`); if (!box) return () => {};
  const video = box.querySelector('video'), start = box.querySelector('[data-open-play]'), label = start.querySelector('.gr-open-label'), end = box.querySelector('.gr-open-end'), cap = box.querySelector('.gr-open-cap');
  const idle = label.textContent, tag = `k${c.n}-opening|`;
  let src = null, recording = null, loading = null, wanted = false, gone = false;
  let lines = [], shown = -1, from = 0, later = 0, attempt = 0, cancelStart = null;
  let source = null, stream = null, direct = true;      // stream: the film's own address, played while it loads; direct: false once that has failed
  const attached = () => !!source || video.hasAttribute('src');
  const detach = () => {
    if (source) { source.onerror = null; source.remove(); source = null; }
    video.removeAttribute('src');
  };
  const say = t => { label.textContent = t; };
  const busy = () => { wanted = true; start.classList.add('busy'); say(U('Lädt …')); };
  const ready = () => { wanted = false; start.classList.remove('busy'); say(idle); };
  const release = () => {
    if (src && recording) URL.revokeObjectURL(src);
    src = recording = null;
  };
  function failed() {
    ready(); start.hidden = false;
    say(U('Der Film lädt gerade nicht. Tippe, um es noch einmal zu versuchen.'));
  }
  const info = async () => {
    const cues = await filmAudio(c.n), film = cues && cues[tag + 'film|-']; if (!film) throw Error('no opening film');
    try { lines = JSON.parse(cues[tag + 'data|-'].say).lines || []; } catch (e) { lines = []; }
    return (stream = film.url);
  };
  // The whole film first, then play: only for a browser that could not play it while it loads.
  const load = () => loading || (loading = (async () => {
    const generation = attempt;
    const url = await info();
    if (gone) return;
    const r = await fetch(url); if (!r.ok) throw Error('opening film ' + r.status);
    const total = +r.headers.get('Content-Length') || 0, parts = []; let got = 0;
    for (const reader = r.body.getReader(); ;) {
      const { done, value } = await reader.read(); if (done) break;
      if (gone) { reader.cancel(); return; }
      parts.push(value); got += value.length; if (wanted && total) say(U('Lädt …') + ' ' + Math.min(99, Math.round(100 * got / total)) + ' %');
    }
    if (gone) return;
    if (!got || (total && got < total)) throw Error('Incomplete opening film');
    recording = new Blob(parts, { type: 'video/mp4' });
    src = URL.createObjectURL(recording);
    if (generation === attempt && !wanted) video.src = src;
  })().finally(() => { loading = null; }));
  // A pending start must never take the sound back from the lesson.
  function stopStarting() {
    ++attempt;
    cancelStart?.(); cancelStart = null; video.onerror = null;
    clearTimeout(later); ready();
  }
  const letGo = () => {
    stopStarting();
    if (attached()) from = video.ended ? 0 : video.currentTime;
    video.pause(); video.controls = false; detach(); video.load();
    cap.classList.remove('on'); cap.innerHTML = ''; shown = -1; start.hidden = !end.hidden;
  };
  // A local blob can fail in WebKit before the first frame. Retry once with
  // the exact bytes inline. No second network request or re-encoding.
  function inlineSource() {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reader.onabort = () => reject(reader.error);
      cancelStart = () => reader.abort();
      reader.readAsDataURL(recording);
    });
  }
  function startVideo(pending) {
    // WebKit can signal "playing" and then fail to decode the first frame.
    // Keep listening for errors until the playback clock actually advances.
    return new Promise((resolve, reject) => {
      // (a film that plays while it loads may take longer, as long as something arrives)
      const late = () => finish(Error('Opening did not start')); let timer = setTimeout(late, 8000);
      const arriving = () => { if (source?.src === stream) { clearTimeout(timer); timer = setTimeout(late, 8000); } };
      video.addEventListener('progress', arriving);
      const begin = from || video.currentTime;
      const progress = () => { if (!video.paused && video.currentTime > begin) finish(); };
      const cancel = () => finish(Error('Opening cancelled'));
      function finish(error) {
        if (cancelStart !== cancel) return;
        cancelStart = null; clearTimeout(timer); video.removeEventListener('progress', arriving); video.onerror = video.ontimeupdate = null;
        if (source) source.onerror = null;
        if (error) reject(error); else resolve();
      }
      cancelStart = cancel;
      video.onerror = () => finish(video.error || Error('Opening media error'));
      if (source) source.onerror = video.onerror;
      video.ontimeupdate = progress;
      try { Promise.resolve(pending || video.play()).then(progress, finish); }
      catch (error) { finish(error); }
    });
  }
  function play() {
    clearTimeout(later);
    document.querySelector('iframe[data-hero]')?.contentWindow?.postMessage({ type: 'werkstatt-pause' }, location.origin);
    const id = ++attempt;
    end.hidden = true; busy();
    function attach() {
      const t = from;
      if (t) video.addEventListener('loadedmetadata', () => { if (id === attempt) video.currentTime = t; }, { once: true });
      video.src = src;
    }
    async function begin(pending) {
      try { await startVideo(pending); }
      catch (error) { return recover(error); }
      if (id !== attempt) return;
      from = 0; ready(); start.hidden = true; cap.classList.toggle('on', lines.length > 0);
      // Some decoders report the error just after playback begins.
      video.onerror = () => recover(video.error);
    }
    async function recover(error) {
      if (id !== attempt) return;
      video.onerror = null;
      start.hidden = false;
      // Respect an explicit browser playback restriction even after a direct tap.
      if (error?.name === 'NotAllowedError') { ready(); return; }
      if (source && source.src === stream) {      // it does not play while it loads: the complete file instead
        direct = false; busy(); from = video.currentTime || from; detach();
        try { await load(); } catch { if (id === attempt) { letGo(); failed(); } return; }
        if (id !== attempt) return;
        attach(); return begin();
      }
      if (recording) {
        busy();
        from = video.currentTime || from;
        try {
          const inline = await inlineSource();
          if (id !== attempt) return;
          cancelStart = null;
          detach(); release(); src = inline; attach();
          return begin();
        } catch { /* Show the retry button below. */ }
      }
      if (id !== attempt) return;
      letGo(); release(); failed();
    }
    if (src) {
      if (!attached()) attach();
      return begin();
    }
    // Ask Safari to play this very element during the tap, even before the
    // recording arrives. Appending a <source> keeps that request alive.
    // Setting video.src or calling load() here would cancel the pending play.
    video.preload = 'auto';
    let pending;
    try {
      pending = video.play();
      pending?.catch(() => { pending = null; });
    } catch { /* Older players need a source before they accept play(). */ }
    const put = (url) => { source = document.createElement('source'); source.type = 'video/mp4'; source.src = url; video.appendChild(source); };
    if (direct) return info().then((url) => {
      if (id !== attempt) return;
      const t = from; if (t) video.addEventListener('loadedmetadata', () => { if (id === attempt) video.currentTime = t; }, { once: true });
      put(url);
      if (!pending || video.paused) { video.load(); return begin(); }
      return begin(pending);
    }, () => { if (id === attempt) { letGo(); failed(); } });
    return load().then(() => {
      if (id !== attempt) return;
      if (!pending || video.paused) { attach(); return begin(); }
      put(src);
      return begin(pending);
    }, () => {
      if (id === attempt) { letGo(); failed(); }
    });
  }

  const rich2 = t => H(t).replace(/\{v:([^}]*)\}/g, '<b>$1</b>').replace(/\{t:([^}]*)\}/g, '<u>$1</u>');
  const step = () => {
    if (!attached()) return;
    const t = video.currentTime, i = lines.findIndex(l => t >= l.at && t < l.to); if (i === shown) return; shown = i; const l = lines[i];
    cap.innerHTML = l ? `${l.name ? `<small>${H(l.name)}</small>` : ''}<span${l.en ? '' : ' lang="en"'}>${rich2(l.text)}</span>${l.en ? `<i lang="en">${H(l.en)}</i>` : ''}` : '';
  };
  start.onclick = () => { if (!wanted && !gone) return play(); };
  // the browser's own controls would cover the subtitles: they come with the first tap on the picture (which also pauses), and go at the end
  const touch = e => { if (video.controls || !attached() || (e.key && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); video.controls = true; video.pause(); };
  video.addEventListener('click', touch); video.addEventListener('keydown', touch);
  box.querySelector('[data-open-again]').onclick = () => { if (wanted || gone) return; if (attached()) video.currentTime = 0; play(); };
  box.querySelector('[data-open-next]').onclick = () => { const f = document.querySelector('iframe[data-hero]') || document.querySelector('.gr-hero'); if (f) scrollTo({ top: scrollY + f.getBoundingClientRect().top - topBar() - 6, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
  video.addEventListener('timeupdate', step); video.addEventListener('seeked', step);
  video.addEventListener('play', () => { end.hidden = true; });
  // Native controls can stay enabled after the first tap. Track playback
  // separately so that resuming also restores the readable phone caption.
  video.addEventListener('pause', () => cap.classList.remove('on'));
  video.addEventListener('playing', () => cap.classList.toggle('on', lines.length > 0));
  video.addEventListener('ended', () => { stopStarting(); if (document.fullscreenElement === video) document.exitFullscreen(); video.webkitExitFullscreen?.(); video.controls = false; end.hidden = false; later = setTimeout(letGo, 600); });
  box.loaded = info().catch(() => {}); // Only its address and its words; the film comes with the tap, which also retries.
  box.pauseOpening = letGo;
  return () => { gone = true; stopStarting(); video.pause(); detach(); release(); };
}
const pauseFrame = f => f?.contentWindow?.postMessage({ type: 'werkstatt-pause' }, location.origin);
// On a phone a film waits in a short picture: title, people and start button are then on the first screen. The tap on
// "Watch" gives it all the room there is (the boards appear above the people).
const waitingHeight = () => innerWidth <= 600 && innerHeight > innerWidth ? Math.max(340, innerWidth * 1.05) : Infinity;
// the 3D film above the chapter's other film; `other` is that film's frame: whichever is started, the other one stops
function mount3d(c, other) {
  const o = c1Twice.has(c) && C1_3D[c.n], below = other.parentNode; if (!o) return () => {};
  below.insertAdjacentHTML('beforebegin', `${partHead(1, 'Animation mit Übungen', o.title, o.text)}<div class="gr-scene gr-scene-first" data-film-3d="${c.n}"></div>${partHead(2, 'Animation mit Übungen', o.other, o.otherText)}`);
  const host = document.querySelector(`[data-film-3d="${c.n}"]`);
  const f = document.createElement('iframe'); f.title = U(o.title); f.allow = 'autoplay; fullscreen'; f.dataset.hero = '1'; f.className = 'gr-sceneframe'; f.src = o.page + '&hero=1&lang=en&pick=1';
  let waiting = true;
  const size = () => { if (!f.classList.contains('werk-max')) f.style.height = Math.round(Math.min(waiting ? waitingHeight() : Infinity, Math.max(180, Math.min(920, (window.visualViewport ? visualViewport.height : innerHeight) - topBar() - bottomBar() - 12)))) + 'px'; };
  host.append(f); size();
  const started = e => { if (e.origin !== location.origin || e.data?.type !== 'werkstatt-focus') return; if (e.source === f.contentWindow) { waiting = false; size(); pauseFrame(other); } else if (e.source === other.contentWindow) pauseFrame(f); };
  addEventListener('message', started);          // (before the page brings the film into view, see sceneFrameMessages)
  const off = sceneFrameMessages(c.n, f), observer = new ResizeObserver(size);
  addEventListener('resize', size); window.visualViewport?.addEventListener('resize', size);
  for (const el of document.querySelectorAll('header, nav.tabs')) observer.observe(el);
  return () => { off(); observer.disconnect(); removeEventListener('message', started); removeEventListener('resize', size); window.visualViewport?.removeEventListener('resize', size); };
}
let heroCleanup = null;
function mountHero(c) {
  heroCleanup?.(); heroCleanup = null;
  const openingOff = mountOpening(c);
  const host = document.querySelector(`[data-werk-hero="${c.n}"]`); if (!host) { heroCleanup = openingOff; return; }
  const filmEdition = englishFilm(c), old = c1Players.get(c) || WERKSTATT[c.n];
  const jumpQuery = /^#\/g\/\d+\/film\?([^/#]+)$/.exec(location.hash)?.[1];
  const destination = jumpQuery ? new URLSearchParams(jumpQuery) : null;
  const edition = destination?.get('edition') || '';
  const requestedLanguage = destination?.get('lang') || '';
  const archivedJump = Boolean(filmEdition && edition === 'archive' && old?.hero);
  const unavailable = destination && (edition === 'archive' ? filmEdition && !archivedJump :
    !filmEdition || !new RegExp('^'+filmEdition+'-k'+c.n+'-en-[a-f0-9]{20}$').test(edition));
  function jumpSource(source) {
    const url = new URL(source, location.href);
    url.searchParams.set('seek', destination.get('seek') || '');
    url.searchParams.set('revision', edition);
    return url.href;
  }
  const W = filmEdition ? { film: [`grammatik/${filmEdition}/index.html?v=6&chapter=${c.n}`, c.title || 'English grammar film'], btn: ['film'], langs: ['en'] } : old;
  const w = W[W.btn[0]];
  // the film starts in the learner's chosen language when it has that version (the stage's own switch still changes it)
  const f = document.createElement('iframe'); f.title = w[1]; // a chapter without the page's explanation languages (B2–C1): the film opens in the learner's chosen help language when
  // it has that version, and shows its own DE | EN switch (&pick=1)
  const pick = !!W.langs && !HL()?.eligible(c), want = pick ? helpLang() : uiLang;
  const defaultLang = !W.langs || W.langs.includes(want) ? want : W.langs.includes('de') ? 'de' : W.langs[0];
  const lang = destination && !unavailable && !archivedJump && ['de','en','sw','fr'].includes(requestedLanguage)
    ? requestedLanguage : defaultLang;
  f.src = filmEdition ? w[0] + '&hero=1&lang=en' : w[0] + '&hero=1' + (lang !== 'de' ? '&lang=' + lang : '') + (pick ? '&pick=1' : '');
  if (destination && !unavailable && !archivedJump) f.src = jumpSource(f.src);
  if (unavailable) {
    const notice = document.createElement('p');
    notice.className = 'gr-tip';
    notice.setAttribute('role', 'status');
    notice.textContent = en() ? 'This feedback link points to a film version that is no longer available.' : 'Die Filmversion dieses Feedback-Links ist nicht mehr verfügbar.';
    host.append(notice);
  }
  if (filmEdition) f.dataset.filmEdition = filmEdition;
  f.allow = 'autoplay; fullscreen'; f.dataset.hero = '1'; f.className = 'gr-sceneframe';
  // Respect the actual visible room, including short screens and the mobile keyboard.
  let resizeFrame = 0, contentHeight = 0;
  let waiting = !destination && !c1Players.has(c) && !W.fit;
  const room = () => Math.max(180, Math.min(920, (window.visualViewport ? window.visualViewport.height : innerHeight) - topBar() - bottomBar() - 12));
  const size = () => {
    if (f.classList.contains('werk-max')) return;
    // (a C1 film reports its height once it is there: about 340 px on a phone, so the text below hardly moves)
    const short = c1Players.has(c) ? Math.min(waitingHeight(), innerWidth <= 600 ? 340 : Infinity) : waiting ? waitingHeight() : Infinity;
    f.style.height = Math.round(contentHeight || Math.min(room(), short)) + 'px';
  };
  const begun = e => { if (waiting && e.source === f.contentWindow && e.origin === location.origin && e.data?.type === 'werkstatt-focus') { waiting = false; size(); } };
  addEventListener('message', begun);          // (before the page brings the film into view, see sceneFrameMessages)
  const queueSize = () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(size); };
  const fitHeight = c1Players.has(c) || W.fit ? h => { contentHeight = Math.min(4000, Math.max(0, h)); queueSize(); } : null;
  if (c1Twice.has(c)) f.loading = 'lazy';      // the second film of the page loads when the reader comes near it
  // Below an opening film the scene waits until that film is on the phone (two at once make both stop and start),
  // or until the reader has scrolled to the scene.
  let sceneSeen = null;
  const first = !destination && document.querySelector(`[data-opening="${c.n}"]`)?.loaded;
  if (first && typeof IntersectionObserver === 'function') {
    const address = f.src; f.removeAttribute('src');
    const begin = () => { sceneSeen.disconnect(); if (!f.hasAttribute('src') && f.isConnected) f.src = address; };
    sceneSeen = new IntersectionObserver(seen => { if (seen.some(x => x.isIntersecting)) begin(); }, { threshold: .6 });
    first.then(begin);
  }
  host.append(f); sceneSeen?.observe(f); size(); queueSize();
  const off3d = mount3d(c, f);
  const off = sceneFrameMessages(c.n, f, null, fitHeight), observer = new ResizeObserver(queueSize);
  let closeArchive = () => {};
  if (filmEdition && (old?.btn || hasEarlierWatch(c))) {
    const archive = document.createElement('details');
    archive.className = 'gr-cream gr-film-archive';
    const button = document.createElement('summary');
    button.textContent = uiLang === 'en' ? 'Archived films' : U('Archivierte Filme');
    archive.append(button);
    const actions = document.createElement('div');
    actions.className = 'row';
    const addArchive = (label, action) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn sm'; b.textContent = label; b.onclick = action;
      actions.append(b);
    };
    let older, stopOlder = () => {};
    const pause = () => f.contentWindow?.postMessage({ type:'werkstatt-pause' }, location.origin);
    if (old?.hero) {
      const languages = {de:'Deutsch',en:'English',sw:'Kiswahili',fr:'Français'};
      const openOlder = (language, seek = false) => {
        pause(); stopOlder(); older?.remove();
        older = document.createElement('iframe'); older.title = old[old.btn[0]][1]+' · '+languages[language];
        older.className = 'gr-sceneframe'; older.allow = 'autoplay; fullscreen';
        const source = old[old.btn[0]][0]+'&hero=1&lang='+language;
        older.src = seek ? jumpSource(source) : source;
        older.style.height = Math.round(room()) + 'px';
        stopOlder = sceneFrameMessages(c.n,older);
        archive.append(older);
        if (seek) focusHero(older);
      };
      for (const [language, name] of Object.entries(languages)) addArchive(name, () => openOlder(language));
      if (archivedJump) { archive.open = true; openOlder(Object.hasOwn(languages, requestedLanguage) ? requestedLanguage : 'de', true); }
    } else {
      if (hasEarlierWatch(c)) addArchive(uiLang === 'en' ? 'Watch earlier film' : U('Früheren Film ansehen'), () => { pause(); openWatch(c.n, true); });
      if (old?.btn) addArchive(old[old.btn[0]][1], () => { pause(); openWerkstatt(c.n, old.btn[0]); });
    }
    archive.append(actions);
    archive.addEventListener('toggle', () => { if (!archive.open) { stopOlder(); older?.remove(); older = null; } });
    host.append(archive);
    closeArchive = () => { stopOlder(); older?.remove(); };
  }
  for (const el of document.querySelectorAll('header, nav.tabs')) observer.observe(el);
  addEventListener('resize', queueSize); window.visualViewport?.addEventListener('resize', queueSize);
  heroCleanup = () => { sceneSeen?.disconnect(); removeEventListener('message', begun); openingOff(); off3d(); off(); closeArchive(); observer.disconnect(); cancelAnimationFrame(resizeFrame); removeEventListener('resize', queueSize); window.visualViewport?.removeEventListener('resize', queueSize); };

}
function openWerkstatt(n, kind) {
  const W = WERKSTATT[n], c = cur && cur.n === n ? cur : CH[n], w = W && (Array.isArray(W[kind]) ? W[kind] : W[W.btn[0]]); if (!c || !w) return;
  if (W.inline && openInline(n, w)) return;
  const previous = document.activeElement, scroll = document.body.style.overflow;
  const d = document.createElement('dialog'); d.setAttribute('aria-label', w[1]);
  d.style.cssText = 'position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#f3e9d8';
  const f = document.createElement('iframe'); f.title = w[1]; f.src = w[0] + (kind === '3d' && window.DK_LIV3D ? '&liv=1' : '') + (livVersion() ? '&lv=' + livVersion() : ''); f.allow = 'autoplay; fullscreen';      // Liv at the saw unless the app page was opened with ?liv3d=0
  f.style.cssText = 'display:block;width:100%;height:100%;border:0';
  const send = () => f.contentWindow?.postMessage({ type: 'werkstatt-texts', texts: werkTexts(c) }, location.origin);
  const onMsg = e => { if (e.source !== f.contentWindow || e.origin !== location.origin) return; if (e.data?.type === 'werkstatt-ready') send(); else if (e.data?.type === 'werkstatt-close') close(); };
  // Once the main film replaces the inline card, an archived scene can
  // open in this dialog. It still needs the same lines as the inline player.
  const close = () => { disconnect(); d.close(); d.remove(); document.body.style.overflow = scroll; previous?.focus?.(); };
  const recorded = W.audio && w === W[W.btn[0]];
  const disconnect = recorded ? sceneFrameMessages(n, f, close, () => {}) : () => removeEventListener('message', onMsg);
  if (!recorded) { addEventListener('message', onMsg); f.addEventListener('load', send); }
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  d.append(f); document.body.append(d); d.showModal(); document.body.style.overflow = 'hidden'; f.focus();
}
const filmVisual = c => { const v = filmVisuals.get(c.n); return v && v.visual?.n === c.n ? { visual: v, lesson: c } : {}; };
const filmTheme = () => ({accent:getComputedStyle(document.documentElement).getPropertyValue('--ac').trim(),brand:window.KONTO?.org()?.name || 'Deutschklinik'});
let lessonFilm=null;
/* Recorded narration (Worker /film-audio, same enrolment rule as the lesson). Its links last 12 hours, so a list is
   reused for 6. Any failure, or a line whose text differs from the film, plays silently with captions. */
const filmAudioLists=new Map();
window.addEventListener('acct:in',()=>filmAudioLists.clear());window.addEventListener('acct:out',()=>filmAudioLists.clear());
function filmAudio(n, edition=''){
  const key=edition ? n+':'+edition : n;
  const hit=filmAudioLists.get(key);if(hit&&Date.now()-hit.at<6*3600e3)return hit.list;
  const list=(async()=>{
    const token=acct()||!window.APP_CONFIG?.openAccess?await ACCT.token():null;   // open access: signed-out visitors hear it too
    const r=await fetch(APP_CONFIG.workerUrl+'/film-audio?chapter='+encodeURIComponent(n)+(edition ? '&edition='+encodeURIComponent(edition) : ''),{headers:token?{Authorization:'Bearer '+token}:{},cache:'no-store'});
    if(!r.ok){if(edition || n===livFilm || c1Films.has(n))filmAudioLists.delete(key);return null;}   // not recorded yet or not enrolled: silent
    const d=await r.json();return Object.fromEntries((d.cues||[]).map(c=>[c.id,{url:c.url,seconds:c.seconds,say:c.say}]));
  })().catch(()=>{filmAudioLists.delete(key);return null;});   // network trouble: try again next time
  filmAudioLists.set(key,{at:Date.now(),list});return list;
}
// a slow answer must not hold up the film: after 4 seconds it starts without the recording
const filmWithAudio=n=>Promise.all([window.loadFilm(),Promise.race([filmAudio(n),new Promise(r=>setTimeout(()=>r(null),4000))])]).then(([,audio])=>audio);
async function openWatch(n, archived=false) {
  const c = CH[n]; if (!c || !(archived ? englishFilm(c) && hasEarlierWatch(c) : hasWatch(c))) return;
  if(c.film){
    try { const audio=await filmWithAudio(n); if(cur!==c)return; window.GRAM_FILM.open(c.film,{...filmTheme(),...filmVisual(c),audio,onExercises:()=>{window.GRAM_FILM.close();jump('grs-u');}}); }
    catch(e){ if(typeof toast==='function')toast('Die Animation konnte nicht geladen werden.'); }
    return;
  }
  try { await window.loadWatch(); } catch (e) { if (typeof toast === 'function') toast('Das Video konnte nicht geladen werden. Bitte prüfe die Internetverbindung.'); return; }
  // The narrated title slide uses its original drawing, independently of
  // the still the learner sees on the page.
  const art = heroOf(c) ? '' : typeof c.art==='function' ? c.art(K) :
    c.scene ? window.GRAM_ART.draw(K, c.scene) : ART[c.art]?.() || '';
  window.WATCH.open(c, { art, draw: scene => window.GRAM_ART.draw(K, scene), number: gNo(c.n), onExercises: () => jump('grs-u') });
}
function jump(anchor) {
  if (cur?.vocab) {
    if (anchor === 'grs-t') anchor = 'grs-l';
    if (anchor === 'grs-m') anchor = 'grs-u';
    if (cur.vocabularyVersion === 2 && anchor?.startsWith('ue-')) {
      const select = V().querySelector('[data-vexercise]');
      if (!select) return;
      const id = anchor.slice(3);
      if ([...select.options].some(option => option.value === id)) select.value = id;
      anchor = 'grs-u';
    }
  }
  const el = anchor && $(anchor); if (!el) return;
  // chapters that show one training round at a time: switch to the round that holds this exercise first
  const root = el.closest('.gr-ch'), round = el.hidden && root?.querySelector('[data-round-select]');
  if (round) { const i = [...root.querySelectorAll('.gr-ue')].indexOf(el); if (i >= 0) { round.value = String(i); round.onchange?.(); } }
  const sec = el.closest('.gr-sec'); if (sec) sec.classList.remove('closed');
  if (el.tagName === 'DETAILS') el.open = true;
  if (cur?.vocab) {
    el.scrollIntoView?.({block:'start'});
    activeVocabSection(anchor);
    return;
  }
  const go = () => { const y = el.getBoundingClientRect().top + window.scrollY - 118; window.scrollTo(0, Math.max(0, y)); };
  setTimeout(go, 60); setTimeout(go, 500);
}
// Guided chapters have separate routes. Keep chapter links, exercises and assignments on the textbook.
const livRoute = n => livIds.includes(n) ? '#/g/' + n + '/liv' : null;
const livFilm = 9101; // Chapter 1 has its own recording set. Later chapters use the A1 edition.
const livIds = A1_WAY;
const livPlace = no => livIds.findIndex(n => fileNo(n) === no) + 1;
// The six parts of A1 and how many chapters each has.
const livParts = [['Say who you are','Sag, wer du bist',4],['Name things','Dinge benennen',4],['Build sentences','Sätze bauen',4],
  ['Do something with things and people','Etwas mit Dingen und Personen tun',5],['Make plans','Pläne machen',7],['Tell a story','Etwas erzählen',6]];
// Scenes that use grammar of a later chapter wait and come back there: file number of the chapter: {scene: chapter that teaches it}.
const livLater = {6:{3:18,4:21},7:{2:24,7:30},10:{3:13,7:14},11:{3:13,5:17},15:{4:13,5:14},4:{5:21}};
// by file number
const livTopics = [
  ['Personal pronouns','Personalpronomen'],['Verb endings','Verbendungen'],
  ['Sein, haben and other special verbs','Sein, haben und andere besondere Verben'],
  ['Vowel changes','Verben mit Vokalwechsel'],['W-questions','W-Fragen'],
  ['Yes/no questions','Ja/Nein-Fragen'],['The verb in second position','Das Verb auf Position 2'],
  ['Plural nouns','Plural der Nomen'],['Der, die or das?','Der, die oder das?'],
  ['Definite, indefinite or no article','Bestimmter, unbestimmter oder kein Artikel'],
  ['Nicht or kein?','Verneinung'],
  ['Two words, one sign','Zusammengesetzte Nomen'],
  ['Who drew whom?','Der Akkusativ'],
  ['Who gets the scarf?','Der Dativ'],
  ['Whose clothes?','Possessivartikel'],
  ['Which bus? This one!','Fragen und zeigen'],
  ['Find the soloist','Personalpronomen im Akkusativ und Dativ'],
  ['Two verbs on stage','Modalverben und Satzklammer'],
  ['A seat at the concert','Können, wollen und möchten'],
  ['A museum sleepover','Müssen, dürfen und sollen'],
  ['Wake up the village','Trennbare Verben'],
  ['Is the cinema open?','an, aus, auf, zu, da, weg'],
  ['Rescue the kite','Imperativ'],
  ['When does the bakery open?','Wann? Präpositionen der Zeit'],
  ['The travelling postcard','Immer Dativ'],
  ['A dog on a mission','Immer Akkusativ'],
  ['Where is the cat?','Wo? Ortsangaben mit Dativ'],
  ['Back at the pool','Präteritum von sein und haben'],
  ['Yesterday’s pizza','Vergangenes erzählen'],
  ['One last photo','Konjunktionen auf Position 0']
];
const livTopic = (n, english) => livTopics[fileNo(n)-1][english?0:1];
let livSession = null;
// Keep the original chapter 1 key so returning learners don't lose their place.
const restartKey = level => {
  const at = window.LearnerJourney?.resetAt?.(level);
  return at ? ':' + at : '';
};
const livKey = (n=1) => (n===1 ? 'gd_a1_liv_v1:' : 'gd_a1_liv_'+n+'_v1:') + (acct()?.id || 'guest') + restartKey('A1');
function livState(n) {
  try { return JSON.parse(localStorage.getItem(livKey(n))) || null; } catch { return null; }
}
function livTitle(n, english) {
  if (n>2) return livTopic(n,english)+(english?' with Liv':' mit Liv');
  return n===2 ? (english?'Verb endings with Liv':'Verbendungen mit Liv')
    : (english?'First words with Liv':'Erste Wörter mit Liv');
}
// How far a learner is: finished scenes per chapter, and the one chapter to go on with.
const livWaits = (n, i) => !!livLater[fileNo(n)]?.[+i + 1];
const livScenes = n => 7 - Object.keys(livLater[fileNo(n)] || {}).length;
const livDone = n => Object.entries(livState(n)?.steps?.done || {}).filter(([i, ok]) => ok && !livWaits(n, i)).length;
const livFull = n => livDone(n) >= livScenes(n);
const livBegun = n => { const s = livState(n); return !!(s && (livDone(n) || s.start || s.steps?.open != null || Object.values(s.steps?.at || {}).some(Boolean) || s.clipTime?.[0] || s.watched?.[0])); };
function livNext() {
  const open = livIds.filter(n => allowed(n)), begun = open.filter(livBegun);
  if (!begun.length) return open[0];
  const seen = n => livState(n)?.seen || 0;
  const last = begun.reduce((a, b) => (seen(b) - seen(a) || fileNo(b) - fileNo(a)) > 0 ? b : a);
  if (!livFull(last)) return last;
  // Progress from before the new order has no date. Those learners go on with the first chapter they have not had yet.
  const from = open.indexOf(seen(last) ? last : begun.find(livFull));
  return open.slice(from).find(n => !livFull(n)) ?? open.find(n => !livFull(n)) ?? last;
}
// One clear way in: the chapter to start or go on with.
function livCard(n = livNext()) {
  css();
  if (n == null) return '';
  const english = en(), begun = livBegun(n), done = livDone(n), all = livScenes(n);
  return `<a class="gr-now" href="${livRoute(n)}"><img src="grammatik/mit-liv/short/${fileNo(n) > 2 ? `journey${fileNo(n)}` : fileNo(n) === 2 ? 'kitchen' : 'card0'}.webp?v=2" width="480" height="270" alt="">
    <span><small>${english ? 'Chapter' : 'Kapitel'} ${gNo(n)}</small><strong>${livTopic(n, english)}</strong>
    ${done ? `<i class="gr-far" style="--p:${Math.round(done / all * 100)}%"><span class="sr-only">${english ? `${done} of ${all} scenes done` : `${done} von ${all} Szenen geschafft`}</span></i>` : ''}
    <em>${begun ? (english ? 'Continue with Liv' : 'Weiter mit Liv') : (english ? 'Start with Liv' : 'Mit Liv starten')} ${icn('arrow-right')}</em></span></a>`;
}
// All chapters in the order they are meant to be learned. The part with the next chapter is open.
function livCards(unfold = true) {
  css();
  const next = livNext(), english = en();
  let at = 0;
  const parts = livCard(next) + livParts.map(([title, titel, count]) => {
    const part = livIds.slice(at, at += count).filter(n => allowed(n));
    if (!part.length) return '';
    const ready = part.filter(livFull).length;
    return `<details class="gr-part"${unfold && part.includes(next) ? ' open' : ''}><summary><b>${english ? title : titel}</b><small>${english ? 'Chapters' : 'Kapitel'} ${gNo(part[0])}–${gNo(part[part.length-1])}${ready ? ` · ${ready} ${english ? 'done' : 'geschafft'}` : ''}</small>${icn('chevron-down')}</summary>
      <ol>${part.map(n => { const done = livDone(n), all = livFull(n);
        return `<li><a href="${livRoute(n)}"${n === next ? ' class="next" aria-current="step"' : ''}><span class="no${all ? ' ok' : ''}">${all ? icn('check') : gNo(n)}</span><span>${livTopic(n, english)}</span>${done && !all ? `<small>${done}/${livScenes(n)}</small>` : ''}</a></li>`; }).join('')}</ol></details>`;
  }).join('');
  return parts && parts + `<div style="display:flex;justify-content:flex-end;margin-top:.6rem"><button type="button" class="btn sm" onclick="GRAM.courseFeedback()">★ Feedback</button></div>`;
}
window.addEventListener('acct:in', closeLiv);
window.addEventListener('acct:out', closeLiv);
function closeLiv() {
  if (!livSession) return;
  const active = livSession;
  livSession = null;
  clearTimeout(active.timer);
  active.frame?.remove();
}
// Grade the learner's first answers against the authorized lesson, using its per-gap rules.
// Only Üben sets count. Watching and practising with hints never generates course credit.
function gradeLivRow(x, i, row) {
  const item = x.items[i];
  if (item == null || !Array.isArray(row) || !row.length ||
      row.some(v => typeof v !== 'string' || v.length > 256)) return null;
  const values = row.map(v=>v.trim()), value = values[0];
  if (x.type === 'fill' || x.type === 'choice') {
    // Fill gaps can accept several spellings. In a choice gap only the
    // first option is the key, even though the player reorders the options.
    const keys = x.type === 'fill'
      ? Array.from(item.matchAll(/\[\[(.*?)\]\]/g), m=>m[1].split('|'))
      : Array.from(item.matchAll(/\(\((.*?)\)\)/g), m=>[m[1].split('|')[0]]);
    if (!keys.length || values.length !== keys.length) return null;
    const right = keys.filter((options,j) => options.some(k=>values[j]===k ||
      (x.type==='fill' && !x.strictCase && values[j].toLowerCase()===k.toLowerCase()))).length;
    return {score:x.perGap ? right : Number(right === keys.length), total:x.perGap ? keys.length : 1, given:values.join('|')};
  }
  if (x.type === 'cases') {
    const keys=Array.from(item.matchAll(/\{([nda]):[^}]*\}/g), m=>m[1]);
    if (!keys.length || values.length!==keys.length || values.some(v=>!/^[nda]$/.test(v))) return null;
    return {score:Number(keys.every((key,j)=>values[j]===key)),total:1,given:values.join('')};
  }
  if (x.type === 'select') {
    if (new Set(values).size !== values.length || values.some(v=>!item.options.includes(v))) return null;
    return {score:Number(values.length===item.ok.length && item.ok.every(v=>values.includes(v))),total:1,given:values.join(' | ')};
  }
  if (values.length !== 1) return null;
  let ok;
  if (x.type === 'match') ok = value === item.r;
  else if (x.type === 'order') ok = item.ok.includes(value);
  else if (x.type === 'type') {
    const clean = v => sentenceNorm(v,x.commas,x.apostrophe);
    ok = item.ok.some(v=>x.strictCase ? clean(v)===clean(value) : clean(v).toLowerCase()===clean(value).toLowerCase());
  } else return null;
  return {score:Number(ok), total:1, given:value};
}
function recordLivSet(chapter, id, rows) {
  const x = chapter.exercises.find(ex => ex.id === id);
  if (!x || !Array.isArray(rows) || rows.length !== x.items.length) return false;
  let score = 0, total = 0;
  const ans = [];
  for (let i=0; i<rows.length; i++) {
    const result = gradeLivRow(x,i,rows[i]);
    if (!result) return false;
    score += result.score;
    total += result.total;
    ans.push(result.given);
  }
  if (!total) return false;
  record({ch:chapter.n,ex:x.id,score,total,passed:score/total>=PASS,at:Date.now(),ans});
  return true;
}
// What the player needs to know about the way through A1. number names the files, place is what the learner sees.
const livEntry = id => ({number:fileNo(id),place:gNo(id),title:livTopic(id,true)});
function livWay(n) {
  const no = fileNo(n), open = livIds.filter(id=>allowed(id)), rest = open.slice(open.indexOf(n)+1);
  const learning=window.ACCT?.learning?.(acct()?.id);
  const goal=learning?.goals?.A1;
  const chosen=Array.isArray(goal?.ids) && goal.ids.includes(n) ? open.filter(id=>goal.ids.includes(id)) : [];
  const next = chosen.length ? chosen.find(id=>id!==n && !livFull(id) && learning.scenes?.[id]!==true) : rest.find(id=>!livFull(id)) ?? rest[0];
  const waits = Object.entries(livLater).flatMap(([from,scenes])=>Object.entries(scenes).map(([scene,to])=>({from:+from,scene:+scene,to})));
  return {
    following:next && livEntry(next),
    later:Object.fromEntries(waits.filter(w=>w.from===no).map(w=>[w.scene,{place:livPlace(w.to),done:!!livState(livIds[livPlace(w.to)-1])?.steps?.back?.[no+'.'+w.scene]}])),
    back:waits.filter(w=>w.to===no).map(w=>{ const id=livIds.find(id=>fileNo(id)===w.from);
      return {number:w.from,scene:w.scene,place:gNo(id),done:!!livState(id)?.steps?.done?.[w.scene-1]}; })
  };
}
const livPage = n => 'grammatik/mit-liv/' + (n===1 ? 'index.html?v=21' : 'verbs.html?v=18');
const livAudio = n => n===1 ? filmAudio(livFilm) : filmAudio(n,'a1');
// While the lesson itself is fetched and checked, the player's public files and the recordings list are already on their way.
function warmLesson(n) {
  livAudio(n);
  if (typeof fetch !== 'function') return;
  const page = new URL(livPage(n), document.baseURI);
  fetch(page).then(r => r.ok ? r.text() : '').then(html => {
    for (const [, file] of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g)) fetch(new URL(file, page)).catch(()=>{});
    if (n!==1) for (const no of new Set([fileNo(n), ...livWay(n).back.map(b => b.number)])) fetch(new URL('schritte/' + no + '.js?v=2', page)).catch(()=>{});
  }).catch(()=>{});
}
// A chapter with a film: the list of its recordings and the film's own files (named in the head of its page) start
// together with the lesson's text. The frame then finds them on the phone.
function warmFilm(n) {
  const c = { n, level: chLevel(n), vocab: isV(n) }, edition = englishFilm(c), W = WERKSTATT[n];
  const page = edition ? `grammatik/${edition}/index.html?v=6&chapter=${n}` : W ? W.hero && W[W.btn[0]][0]
    : c1Films.has(n) && `grammatik/c1/${n === 417 ? 'repair' : 'index'}.html?v=4&chapter=${n}`;
  if (!page || c.vocab || !(acct() || window.APP_CONFIG?.openAccess) || !allowed(n)) return;
  filmAudio(n, edition);
  if (navigator.connection?.saveData || openingOf(c)) return;      // (the opening film comes first)
  warmPage(page);
}
// The player's files are the same for every chapter and stay on the phone: on the list of chapters they come ahead.
const warmed = new Set();
function warmPage(page) {
  const url = new URL(page, document.baseURI); if (warmed.has(url.href)) return; warmed.add(url.href);
  fetch(url).then(r => r.ok ? r.text() : '').then(html => {
    for (const [, file] of html.matchAll(/<link rel="(?:preload|modulepreload|stylesheet)" href="([^"]+)"/g)) fetch(new URL(file, url), { priority: 'low' }).catch(() => {});
  }).catch(() => warmed.delete(url.href));
}
function warmPlayer() {
  const cn = navigator.connection;
  if (!(acct() || window.APP_CONFIG?.openAccess) || cn && (cn.saveData || /2g/.test(cn.effectiveType || ''))) return;
  setTimeout(() => { if (isGram()) warmPage('grammatik/a1/index.html'); }, 2500);
}
async function openLiv(n=1) {
  closeLiv();
  const user = acct()?.id, epoch = lessonEpoch, key = livKey(n), session = livSession = {};
  const active = () => livSession === session && location.hash === livRoute(n) && epoch === lessonEpoch &&
    user === acct()?.id && allowed(n);
  const fallback = () => {
    if (!active()) return;
    closeLiv();
    filmAudioLists.delete(n!==1 ? n+':a1' : livFilm);
    V().innerHTML = `<div class="empty"><p>${en()?'Liv couldn’t load. You can still open the chapter.':'Liv konnte nicht geladen werden. Du kannst das Kapitel trotzdem öffnen.'}</p>
      <button class="btn" id="liv-retry">${en()?'Try again':'Erneut versuchen'}</button>
      <a class="btn primary" href="#/g/${n}">${en()?'Course content':'Kursinhalt'}</a></div>`;
    $('liv-retry').onclick = () => view(n+'/liv','g');
  };
  V().innerHTML = `<div class="loading"><div class="spin"></div>${en()?'Getting Liv ready …':'Liv macht sich bereit …'}</div>
    <a class="btn" href="#/g/${n}">${en()?'Course content':'Kursinhalt'}</a>`;
  session.timer = setTimeout(fallback,30000);
  try {
    const chapter = CH[n];
    const [cues, trans] = await Promise.all(n!==1
      ? [livAudio(n), loadHelp(chapter,'en')]
      : [livAudio(n)]);
    if (!active()) return;
    if (!cues || (n===1 && (!cues['a1-liv|data|-'] || !cues.intro))) return fallback();
    const frame = session.frame = document.createElement('iframe');
    frame.className = 'gr-liv-frame';
    frame.title = livTitle(n,en());
    frame.allow = 'fullscreen; autoplay; microphone';
    frame.referrerPolicy = 'no-referrer';
    frame.src = livPage(n);
    frame.style.visibility='hidden';
    // A link from the feedback inbox (?spot=…) opens that very place. Looking there saves nothing.
    let wanted = null, feedback = null;
    try { wanted = new URLSearchParams(location.search).get('spot'); } catch {}
    try { feedback = await feedbackModule(); } catch {}
    if (!active()) return;
    const visit = wanted && feedback?.spotState(wanted, livState(n), n===1);
    frame.onload = async () => {
      if (!active()) return;
      try {
        const profile = window.KONTO?.profile?.();
        const firstName = profile?.display_name?.trim().split(/\s+/)[0] || '';
        const visualPractice=!visit && location.search && visualEnabled()?{reviews:await visualReviews(user)}:null;
        if (!active()) return;
        await frame.contentWindow.startLiv({
          visualPractice,
          firstName, cues, state:visit || livState(n), trans, lessonId:n,
          chapters:livIds.filter(id=>allowed(id)).map(livEntry),
          ...livWay(n), voice:() => active() ? livVoice() : null, boards:() => active() && n===1 ? livBoards(n) : null,
          recordings:number => { const id=livIds.find(id=>fileNo(id)===number); return active() && id && allowed(id) ? livAudio(id) : null; },
          openChapter(number) {
            const id=livIds.find(id=>fileNo(id)===number);
            if (active() && id && allowed(id)) location.hash=livRoute(id);
          },
          lesson:{examples:chapter.examples,exercises:chapter.exercises,speak:chapter.speak},
          check:(pack,i,row) => active() && gradeLivRow(chapter.exercises[pack],i,row),
          save(state) {
            if (!active() || visit) return;
            // Looking at a finished chapter again does not change where the learner goes on.
            const wasFull = livFull(n);
            const seen = wasFull ? livState(n)?.seen : Date.now();
            try { localStorage.setItem(key,JSON.stringify({...state,seen})); } catch {}
            if (!wasFull && user && livFull(n) && window.KONTO?.profile?.()?.role === 'learner') {
              window.ACCT?.learning?.(user, data => ({...data, scenes:{...data.scenes, [n]:true}}));
            }
          },
          submit:(id,rows) => active() && !visit && recordLivSet(chapter,id,rows),
          content:() => { if (active()) location.hash='#/g/'+n; },
          level:() => { if (active()) location.hash=user?'#/kurs/A1':'#/g'; }
        });
        if (!active()) return;
        clearTimeout(session.timer);
        V().querySelectorAll(':scope > :not(iframe)').forEach(el=>el.remove());
        frame.style.visibility='visible';
        // The lesson's own spots; a scene that came back from an earlier chapter is reported under that chapter.
        try { feedback?.decorateFrame(frame, en()?'en':'de', ({from,...spot}) => {
          const id = from && livIds.find(x=>fileNo(x)===from) || n;
          return { ...feedbackAt(id), lang:en()?'en':'de', build:appBuild(), ...spot, ...(id!==n && { label:spot.label+' (shown in Chapter '+gNo(n)+')' }) };
        }); } catch {}
        window.LearnerJourney?.enter(n,'A1','liv',frame);
        document.title=frame.title+' · Deutschklinik';
      } catch { fallback(); }
    };
    V().append(frame);
  } catch { fallback(); }
}

// Use the normal lesson access checks and keep listening progress separate
// from exercise attempts. The child never receives account credentials.
function openPractice(n, anchor) {
  const path=location.hash, user=acct()?.id, epoch=lessonEpoch;
  const key='gd_grammar_practice_v1:'+n+':'+(user||'guest')+restartKey(chLevel(n));
  const frame=document.createElement('iframe');
  const session={frame};
  const active=()=>livSession===session && frame.isConnected && location.hash===path &&
    user===acct()?.id && epoch===lessonEpoch && allowed(n);
  const fallback=()=>{
    if(!active())return;
    closeLiv();
    V().innerHTML=`<div role="alert" class="empty">
      <p>${en()?'Practice couldn’t load.':'Die Übung konnte nicht geladen werden.'}</p>
      <button class="btn" id="practice-retry">${en()?'Try again':'Erneut versuchen'}</button>
      <a class="btn primary" href="${hashOf(n)}">${en()?'Back to chapter':'Zum Kapitel'}</a></div>`;
    $('practice-retry').onclick=()=>view(n+'/'+anchor,'g');
  };
  const title=window.GRAM_PRACTICE[n].title;
  frame.className='gr-liv-frame';
  frame.title=title+(en()?' · Read and listen':' · Lesen und Hören');
  frame.allow='autoplay; microphone';
  frame.referrerPolicy='no-referrer';
  frame.src='grammatik/leseraum/index.html?v=5';
  frame.onerror=fallback;
  frame.onload=async()=>{
    if(!active())return;
    let state;
    try { state=JSON.parse(localStorage.getItem(key)); } catch {}
    try {
      await frame.contentWindow.startPractice({
        id:n,lang:en()?'en':'de',mode:anchor==='hoeren'?'listen':anchor==='lesen'?'read':'r'+anchor.slice(-1),
        state, save(value){
          if(active())try { localStorage.setItem(key,JSON.stringify(value)); } catch {}
        },
        exit(part){
          if(active())location.hash=hashOf(n)+'/'+(part?'reading-'+part:'listening');
        }
      });
      if(active())window.LearnerJourney?.enter(n,chLevel(n),anchor,frame);
      clearTimeout(session.timer);
    } catch { fallback(); }
  };
  lessonFilm?.dispose();lessonFilm=null;cur=curView=null;
  livSession=session;
  session.timer=setTimeout(fallback,25000);
  V().replaceChildren(frame);
  document.title=frame.title+' · Deutschklinik';
}

async function chapter(n, anchor) {
  const route=location.hash, study=/^(lesen[123]?|hoeren)$/.test(anchor);
  const guided = !!livRoute(n) && anchor==='liv' && location.hash===livRoute(n);
  if(guided){ lessonFilm?.dispose();lessonFilm=null;cur=null;curView=null; }
  const back = `<div class="row" style="margin-bottom:.6rem"><a class="btn sm" href="#/${isV(n) ? 'v' : 'g'}">${icn('arrow-left')} ${isV(n) ? 'Wortschatz' : 'Grammatik'}</a></div>`;
  if (READY[n] && !allowed(n)) { const l = chLevel(n); V().innerHTML = `${back}<div class="empty"><span class="em">${icn('lock')}</span><h1 class="page">${en() ? 'Level' : 'Niveau'} ${H(l)} ${en() ? 'is locked' : 'ist gesperrt'}</h1><p class="sub">${window.KONTO && KONTO.org() ? (en() ? 'Your teacher unlocks new levels for you.' : 'Neue Niveaus schaltet deine Lehrkraft für dich frei.') : (en() ? `Enroll in ${l} to open this ${isV(n) ? 'topic' : 'chapter'}.` : `Schreib dich für ${l} ein, um dieses ${isV(n) ? 'Thema' : 'Kapitel'} zu öffnen.`)}</p><p>${lockBtn(l)}</p></div>`; icons(); return; }
  if (!READY[n]) { V().innerHTML = `${back}<div class="empty"><span class="em">${icn('hourglass')}</span><h1 class="page">${isV(n) ? 'Dieses Thema' : 'Kapitel ' + n} kommt bald</h1><p class="sub">Daran wird gerade gearbeitet.</p></div>`; icons(); return; }
  V().innerHTML = `<div class="loading"><div class="spin"></div>${en() ? 'Loading lesson …' : 'Kapitel wird geladen …'}</div>`;
  const single = /^learn(?:-[\w-]{1,40})?$/.test(anchor || '') && !livRoute(n) && !isV(n) && !isRef(n);
  const c1 = !single && !study && c1Films.has(n) && !WERKSTATT[n] && (acct() || window.APP_CONFIG?.openAccess)
    ? Promise.race([filmAudio(n), new Promise(resolve => setTimeout(() => resolve(null), 4000))]) : null;
  if (guided) warmLesson(n); else if (!study) warmFilm(n);
  try { await loadChapter(n); } catch (e) {
    if (location.hash!==route || !onCh(n) || (livRoute(n) && guided!==(location.hash===livRoute(n)))) return;
    V().innerHTML = `${back}<div class="empty"><span class="em">⚠️</span>${e.status === 401 || e.status === 403
      ? (en() ? 'Sign in and enrol in this level to open the lesson.' : 'Bitte anmelden und für dieses Niveau einschreiben.')
      : (en() ? 'The lesson could not be loaded. Please check your connection and try again.' : 'Das Kapitel konnte nicht geladen werden. Bitte prüfe die Verbindung und versuche es erneut.')}</div>`;
    return;
  }
  if (location.hash!==route || !onCh(n) || (livRoute(n) && guided!==(location.hash===livRoute(n)))) return;
  if (guided) return openLiv(n);
  if (single && CH[n].level==='C1') {
    await window.loadC1Guide?.();
    if (location.hash!==route || !CH[n] || !allowed(n)) return;
  }
  if (!single && ['A2','B1','B2','C1'].includes(CH[n].level) && !CH[n].vocab && !isRef(n)) {
    if(!window.GRAM_PRACTICE) {
      try { await import('./leseraum/course.js?v=2'); }
      catch { console.warn('Reading activities are temporarily unavailable.'); }
    }
    if (location.hash!==route || !CH[n] || !allowed(n)) return;
    if (window.GRAM_PRACTICE?.[n] && study) return openPractice(n,anchor);
  }
  if (c1) {
    const audio = await c1;
    if (!onCh(n) || !CH[n]) return;
    prepareC1(CH[n], audio);
  }
  if (helpLang() !== 'de' && HL()?.eligible(CH[n])) { await loadHelp(CH[n], helpLang()); if (!onCh(n) || !CH[n]) return; }
  if(location.hash!==route || location.hash===livRoute(n))return;
  const focused = single && focusMode(CH[n],anchor);
  if (focused || cur !== CH[n] || V().querySelector('.focused-lesson') || !V().querySelector(CH[n].vocabularyVersion === 2 ? '.vw-studio' : '.gr-ch')) render(CH[n], anchor);
  if(!focused){
    jump(anchor);
    notePlace(n, /^(ue-[\w-]+|grs-[a-z])$/.test(anchor || '') ? anchor : null);
  }
  if(window.LearnerJourney && !isRef(n)){
    const step=focused && CH[n].level==='C1' && anchor==='learn'?'learn-clip-0':anchor;
    window.LearnerJourney.enter(n,chLevel(n),focused && !/^learn-(clip|try)-/.test(step)?null:step);
  }
  pull().then(() => { if (cur === CH[n] && onCh(n)) { refreshBadges(); sync(); } });
}
function render(c, anchor) {
  if(anchor===undefined)anchor=location.hash.split('/')[3];
  lessonFilm?.dispose();lessonFilm=null;
  window.C1_VOCAB?.leave();
  cur = c; curView = c;
  const helpOn = !!HL()?.eligible(c), hl = helpOn ? helpLang() : 'de', hmap = hl === 'de' ? null : helpMaps.get(c.n + ':' + hl);
  uiLang = hl;
  const world = c.vocab && WELTEN[c.n];
  if (world && new URLSearchParams(location.search).has(world.entry)) {
    V().innerHTML = `<div class="row"><a class="btn sm" href="./${hashOf(c.n)}">${icn('arrow-left')} Wortliste und Übungen</a></div>${weltCard(c)}`;
    icons(); return;
  }
  if (c.vocabularyVersion === 2) { renderVocabularyStudio(c, anchor); return; }
  if (c.vocab) { renderVocab(c); return; }
  for (const x of c.exercises) if (x.gen) x.items = x.gen();
  if (c.speak && c.speak.gen) c.speak.items = c.speak.gen(); const info = chInfo(c.n), pr = chapterProgress(c);
  // v: the same chapter with its explanation texts in the chosen language (c itself in German). Exercises are drawn from
  // c's own exercise objects; v only supplies their titles and instructions.
  const v = hmap ? HL().view(c, hmap) : c; curView = v;
  if (focusMode(c,anchor)) return focusLesson(c,v,anchor,hl);
  const practice=window.GRAM_PRACTICE?.[c.n];
  const studyLink=(part,label)=>`<a class="btn sm" href="${hashOf(c.n)}/${part}">${icn(part==='hoeren'?'headphones':'book-open')}${H(label)}</a>`;
  const practiceLinks=practice?studyLink('lesen',en()?'Read & listen':'Lesen & hören')+studyLink('hoeren',en()?'Listen & speak':'Hören & sprechen'):'';
  const blocks = v.understand.map((b,i)=>{
    const part=practice?.sections.indexOf(i+1)??-1;
    if(part<0)return block(b);
    return block(b)+`<div class="row gr-reading" id="reading-${part+1}">${studyLink('lesen'+(part+1),
      (en()?'Read & listen':'Lesen & hören')+' · '+practice.readings[part])}</div>`;
  }).join('');
  const picker = helpOn ? `<label class="gr-hl" title="${H(U('Sprache der Erklärungen'))}">${icn('languages')}<select data-help-lang aria-label="${H(U('Sprache der Erklärungen'))}">${['de', ...HL().LANGS].map(l => `<option value="${l}"${l === hl ? ' selected' : ''}>${l === 'de' ? 'Deutsch' : HL().NAMES[l]}</option>`).join('')}</select></label>` : '';
  const helpMiss = hl !== 'de' && !hmap ? `<p class="gr-tip">${icn('info')} ${U('Die Übersetzung konnte nicht geladen werden. Die Erklärungen stehen auf Deutsch da.')}</p>` : '';
  const hasExamples=!!c.examples?.length,hasSpeak=!!c.speak?.items?.length;
  const ttl = v.title !== c.title ? `<p class="gr-tt">${H(v.title)}</p>` : '';
  const onTop = heroOf(c) || !!openingOf(c);   // the title stands above the scene or the opening film, not beside the picture
  const guidedRoute=livRoute(c.n) || (c.level==='C1' && !isRef(c.n) && !c.vocab ? hashOf(c.n)+'/learn':'');
  const html = `<div class="row gr-top" style="margin-bottom:.6rem"><a class="btn sm" href="#/g">${icn('arrow-left')} ${U('Grammatik')}</a>${picker}</div>${helpMiss}
  ${guidedRoute && !c.vocab ? `<nav class="gr-liv-switch" aria-label="${c.level}"><a class="btn sm primary" href="${guidedRoute}">${icn('play')} ${en()?'Learn with Liv':'Mit Liv lernen'}</a><strong aria-current="page">${icn('book-open')} ${en()?'Course content':'Kursinhalt'}</strong></nav>` : ''}
  <article lang="de" class="gr-ch">
   ${onTop ? `<div class="gr-scenehead"><p class="gr-eyebrow">${U('Kapitel')} ${gNo(c.n)} · ${H(v.group)} · <span class="gr-lv ${c.level}">${c.level}</span></p><h1>${H(c.title)}</h1>${ttl}</div>${openingHTML(c)}${heroOf(c) ? `<div class="gr-scene" data-werk-hero="${c.n}"></div>` : ''}` : ''}
   <div class="gr-hero${heroOf(c) ? ' gr-hero-after' : ''}"><div>
     ${onTop ? '' : `<p class="gr-eyebrow">${isRef(c.n) ? U('Nachschlagen und trainieren') : `${U('Kapitel')} ${gNo(c.n)} · ${H(v.group)}`} · <span class="gr-lv ${c.level}">${c.level}</span></p>
     <h1>${H(c.title)}</h1>${ttl}`}<p class="gr-kick">${H(c.kicker)}</p><p class="gr-intro">${rich(v.intro)}</p>
     <div class="gr-prog" id="grprog">${progHTML(pr)}</div>
     <div class="row" style="margin-top:.8rem">${watchBtn(c)}${werkBtn(c)}${practiceLinks}<button class="btn sm" onclick="GRAM.practice('solo')">${icn('gamepad-2')} ${U('Im Spiel üben')}</button></div></div>
     ${heroOf(c) ? '' : `<figure class="gr-art">${chapterStill(c)}<figcaption><span>${fmt(c.hero)}</span>${sayBtn(c.hero)}</figcaption></figure>`}
   </div>
   <nav class="gr-toc"><a href="#grs-v" data-jump>${icn('lightbulb')} ${U('Verstehen')}</a>${hasExamples?`<a href="#grs-b" data-jump>${icn('quote')} ${U('Beispiele')}</a>`:''}<a href="#grs-u" data-jump>${icn('pencil')} ${U('Üben')}</a>${hasSpeak?`<a href="#grs-s" data-jump>${icn('mic')} ${U('Sprechen')}</a>`:''}${secAllBtn()}</nav>
   <section class="gr-sec" id="grs-v"><h2><span class="gr-sn">1</span>${U('Verstehen')}</h2>${c.film?'<div class="gf-inline" data-film-host></div>':''}${heroOf(c) ? '' : werkCard(c)}${blocks}</section>
   ${hasExamples?`<section class="gr-sec" id="grs-b"><h2><span class="gr-sn">2</span>${U('Beispiele')}</h2>
     <div class="gr-legend"><span class="n">${U('Nominativ – wer?')}</span><span class="d">${U('Dativ – wem?')}</span><span class="a">${U('Akkusativ – was?')}</span></div>
     <ul class="gr-exs">${c.examples.map(s => `<li><span class="s">${fmt(s)}</span>${sayBtn(s)}</li>`).join('')}</ul>
     <p class="gr-tip">${icn('mouse-pointer-click')} ${U('Tippe auf ein Wort, um es im Wörterbuch nachzuschlagen.')}</p></section>`:''}
   <section class="gr-sec" id="grs-u"><h2><span class="gr-sn">${hasExamples?3:2}</span>${U('Üben')}</h2>
     <p class="sub" style="margin:-.3rem 0 1rem">${U('Bestanden ab %1 % richtigen Antworten. Die Lösung kannst du nach dem ersten Prüfen ansehen.', Math.round(PASS * 100))}</p>
     <div class="gr-play"><span>${icn('gamepad-2')} ${U('Übe dieses Kapitel auch im Spiel:')}</span><button class="btn sm primary" onclick="GRAM.practice('solo')">${icn('user-round')} ${U('Allein spielen')}</button><button class="btn sm" onclick="GRAM.practice('host')">${icn('users')} ${U('Live mit Gruppe')}</button></div>
     ${c.exercisePaging?`<div class="gr-round-nav"><label>${U('Trainingsrunde')} <select data-round-select aria-label="${H(U('Trainingsrunde'))}">${v.exercises.map((x,i)=>`<option value="${i}">${H(x.title)}</option>`).join('')}</select></label><button class="btn sm" data-round-step="-1" aria-label="${H(U('Vorherige Trainingsrunde'))}">←</button><button class="btn sm" data-round-step="1" aria-label="${H(U('Nächste Trainingsrunde'))}">→</button><span data-round-status aria-live="polite"></span></div>`:''}
     ${c.exercises.map((x, i) => exHTML(x, i + 1, v.exercises[i])).join('')}</section>
   ${hasSpeak?`<section class="gr-sec" id="grs-s"><h2><span class="gr-sn">${hasExamples?4:3}</span>${U('Sprechen')}</h2>${SPEAK[c.n]?`<div data-speak-host="${c.n}"></div>`:''}${speakHTML(c.speak, v.speak)}</section>`:''}
   ${practice?`<div class="gr-play" id="listening"><strong>${en()?'Three listening stories · Six spoken questions':'Drei Hörtexte · Sechs Fragen zum Sprechen'}</strong>${studyLink('hoeren',en()?'Listen & speak':'Hören & sprechen')}</div>`:''}
  </article>`;
  V().innerHTML = HL() ? HL().marks(html, uiLang) : html;
  const pick = V().querySelector('[data-help-lang]'); if (pick) pick.onchange = () => setHelpLang(pick.value);
  wire(c); icons(); mountHero(c); mountSpeak(c); feedbackSpots(c);
  mountVisual(c,V().querySelector('#grs-u'));
  if (!c.vocab && typeof loadExerciseInteraction === 'function') {
    const section = V().querySelector('#grs-u');
    loadExerciseInteraction(c.n, isRef(c.n) ? 'ref' : c.level).then(enhance => {
      if (section?.isConnected && cur === c) enhance?.(section, hl, (row, i) => {
        const id = row.closest('.gr-ue').dataset.ex;
        return inspectItem(c.exercises.find(ex => ex.id === id), row, i);
      });
    });
  }
  if (!c.vocab && typeof loadGrammarInteraction === 'function') {
    const page = V().querySelector('.gr-ch');
    loadGrammarInteraction(c.n, isRef(c.n) ? 'ref' : c.level).then(enhance => {
      if (page?.isConnected && cur === c) enhance?.(page, { n:c.n, lang:hl, fmt, H, sayBtn, chapter:c.title, number:gNo(c.n) });
    });
  }
  if(c.film){
    const host=document.querySelector('[data-film-host]');
    filmWithAudio(c.n).then(audio=>{if(host.isConnected&&cur===c)lessonFilm=window.GRAM_FILM.mount(host,c.film,{...filmTheme(),...filmVisual(c),audio,onExercises:()=>jump('grs-u')});})
      .catch(()=>{if(host.isConnected)host.textContent=U('Die Animation konnte nicht geladen werden. Du kannst die Erklärungen und Übungen darunter weiter nutzen.');});
  }
}

// Every part of an A1 chapter takes feedback (feedback.mjs), with the exact spot it came from.
const feedbackModule = () => import(new URL('grammatik/feedback.mjs?v=1', document.baseURI).href);
const feedbackAt = n => ({ n, level:'A1', number:n>200 ? n-200 : gNo(n), chapter:CH[n]?.title || livTopic(n,true), lang:['en','fr','sw'].includes(uiLang) ? uiLang : en() ? 'en' : 'de' });
const appBuild = () => { try { return new URL(document.querySelector('script[src*="grammatik/grammatik.js"]')?.src || location.href).searchParams.get('v') || 'web'; } catch { return 'web'; } };
function feedbackSpots(c) {
  if (c.level !== 'A1') return;
  const page = V().querySelector('.gr-ch');
  if (page) feedbackModule().then(m => { if (page.isConnected && cur === c) m.decorate(page, feedbackAt(c.n), appBuild()); }).catch(()=>{});
}

// Feedback on the A1 course as a whole (under the chapter list) and inside a game played from an A1 chapter.
async function courseFeedback() {
  const m = await feedbackModule(), lang = en() ? 'en' : 'de';
  m.openFeedback(document, { level:'A1', n:0, number:0, chapter:'A1', lang, build:appBuild(), area:'course', section:lang==='en'?'A1 course':'A1-Kurs' }, window.APP_CONFIG);
}
let gameButton = null;
async function gameFeedback(id, kind) {
  gameButton?.remove();
  const n = Number(id), route = location.hash, level = CH[n]?.level || GROUPS.flatMap(g=>g.ch).find(c=>c[0]===n)?.[3];
  if (level !== 'A1') return;
  const m = await feedbackModule(), lang = en() ? 'en' : 'de';
  if (location.hash !== route) return;
  const button = gameButton = m.link(document, lang, () => {
    const vocab = isV(n), shown = (document.getElementById('gmin')?.innerText || '').replace(/\s+/g,' ').trim(), at = /^(\d+) ?\/ ?(\d+)/.exec(shown);
    m.openFeedback(document, { ...feedbackAt(n), ...(vocab && { chapter:GROUPS.flatMap(g=>g.ch).find(c=>c[0]===n)[1] }), lang, build:appBuild(), area:'game',
      section:'Game · '+kind, item:at ? 'Question '+at[1]+' of '+at[2] : '', text:shown.slice(0,600) }, window.APP_CONFIG);
  });
  button.style.cssText = 'position:fixed;left:.7rem;bottom:max(.7rem,env(safe-area-inset-bottom));z-index:90;background:var(--card)';
  document.body.append(button);
  const gone = () => { if (location.hash !== route) { button.remove(); removeEventListener('hashchange', gone); } };
  addEventListener('hashchange', gone);
}

// A focused entry into the real course, using the chapter's own instructions,
// help language, grading, exercise interactions and account sync. The regular
// chapter route remains intact for films, reference material and deep links.
function focusMode(c, anchor) {
  return c && !c.vocab && !isRef(c.n) && !livRoute(c.n) &&
    /^learn(?:-[\w-]{1,40})?$/.test(anchor || '') && c.exercises.some(x=>x.graded!==false);
}
const guideKey=n=>[n,en(),acct()?.id,lessonEpoch].join('|');
function guidedC1(c,v,anchor,hl) {
  const n=c.n, w=WERKSTATT[n];
  const film=w?w[w.btn[0]][0]:`grammatik/c1/${n===417?'repair':'index'}.html?v=6&chapter=${n}`;
  const here=anchor==='learn'?'learn-clip-0':anchor;
  let frame=null, part=here;
  const enter=()=>window.LearnerJourney?.enter(n,c.level,part,frame);
  const lesson=window.C1Guide.mount({
    view:V(), c, anchor:here, chapter:gNo(n), en:en(), H, icon:icn, icons,
    home:window.KONTO?.level?.()===c.level?'#/start':'#/kurs/'+c.level,
    chapters:window.GRAM.chapters().filter(x=>x.level===c.level && !x.vocab && !x.ref && allowed(x.n)),
    film, voice:livVoice, audio:()=>filmAudio(n),
    opening:openingOf(c) && {
      title:U(openingOf(c).title), text:U(openingOf(c).text), html:openingHTML(c,true),
      mount(host,next){
        const off=mountOpening(c);
        host.querySelector('[data-open-next]').onclick=next;
        return off;
      }
    },
    ready(f){ frame=f; enter(); },
    enter(step){ if(step!==part){ part=step; enter(); } },
    passed(id){ const r=best(n,id); return !!r && r.score/r.total>=PASS; },
    secret(ex){
      const answers=[], sentences=[];
      for(const item of ex.items||[]){
        if(typeof item==='string'){
          sentences.push(plain(item));
          for(const m of item.matchAll(/\(\(([^)]+)\)\)|\[\[\^?([^\]]+)\]\]/g)){
            const parts=(m[1]||m[2]).split('|');
            answers.push(...(m[1]?parts.slice(0,1):parts));
          }
        }else if(Array.isArray(item.ok))answers.push(...item.ok);
        else if(item.r)answers.push(item.r);
      }
      return {answers,sentences};
    },
    renderExercise(ex,section){
      const ix=c.exercises.indexOf(ex);
      const html=exHTML(ex,ix+1,v.exercises[ix]);
      section.innerHTML=HL()?HL().marks(html,uiLang):html;
      wire(c);
      enhanceExercise(c,ex,section,hl);
      notePlace(n,'ue-'+ex.id);
    }
  });
  lessonFilm=Object.assign(lesson,{key:guideKey(n)});
  icons();
  window.scrollTo(0,0);
}
function focusLesson(c, v, anchor, hl) {
  if(c.level==='C1' && window.C1Guide && window.LivGuard && window.C1Concepts?.[c.n])return guidedC1(c,v,anchor,hl);
  const practice = c.exercises.filter(x=>x.graded!==false);
  const pending = x => {
    const result=best(c.n,x.id);
    return !result || result.score/result.total<PASS;
  };
  const candidate=practice.find(x=>'learn-'+x.id===anchor);
  const ex=candidate || practice.find(pending) || practice[0];
  const idx=practice.indexOf(ex), allIndex=c.exercises.indexOf(ex);
  const next=practice[idx+1], prev=practice[idx-1];
  const link=x=>hashOf(c.n)+'/learn-'+x.id;
  const title=v.title||c.title;
  const item=exHTML(ex,allIndex+1,v.exercises[allIndex]);
  const home=window.KONTO?.level?.()===c.level?'#/start':'#/kurs/'+c.level;
  const showIntro = idx === 0 && !best(c.n, ex.id);
  const overview=`<details class="focus-hint" ${showIntro?'open':''}><summary>${en()?'Show explanation':'Erklärung anzeigen'}</summary>
    <p>${rich(v.intro)}</p>${(c.examples||[]).slice(0,2).map(s=>`<p>${fmt(s)} ${sayBtn(s)}</p>`).join('')}</details>`;
  const html=`<article class="gr-ch focused-lesson">
    <div class="row"><a class="btn sm" href="${home}">${icn('arrow-left')} ${en()?'Back to Today':'Zur Startseite'}</a>
      <span class="spacer"></span><a href="${hashOf(c.n)}" class="btn sm">${icn('book-open')} ${en()?'Course content':'Kursinhalt'}</a></div>
    <p class="gr-eyebrow">${c.level} · ${en()?'Chapter':'Kapitel'} ${gNo(c.n)} · ${en()?'Exercise':'Übung'} ${idx+1} / ${practice.length}</p>
    <h1 class="page">${H(title)}</h1>
    <div id="grprog" class="gr-prog">${progHTML(chapterProgress(c))}</div>
    <select class="input" data-focus-jump aria-label="${en()?'Choose exercise':'Übung wählen'}">
      ${practice.map((x,i)=>`<option value="${link(x)}" ${x===ex?'selected':''}>${i+1} · ${H(x.title)}</option>`).join('')}
    </select>
    ${overview}
    <section id="grs-u" lang="de">${item}</section>
    <div class="row focus-nav">
      ${prev?`<a class="btn sm" href="${link(prev)}">${icn('arrow-left')} ${en()?'Previous':'Zurück'}</a>`:''}
      <span class="spacer"></span>
      <a class="btn primary" data-focus-next href="${next?link(next):home}">
        ${next?(en()?'Next exercise':'Nächste Übung'):(en()?'Back to Today':'Zur Startseite')} ${icn('arrow-right')}
      </a></div>
  </article>`;
  V().innerHTML=HL()?HL().marks(html,uiLang):html;
  wire(c); icons();
  V().querySelector('[data-focus-jump]').onchange=e=>{location.hash=e.target.value;};
  enhanceExercise(c,ex,V().querySelector('#grs-u'),hl);
  notePlace(c.n,'ue-'+ex.id);
  window.scrollTo(0,0);
}
function enhanceExercise(c,ex,section,hl){
  if(typeof loadExerciseInteraction==='function'){
    loadExerciseInteraction(c.n,c.level).then(enhance=>{
      if(section.isConnected && cur===c)enhance?.(section,hl,(row,i)=>inspectItem(ex,row,i));
    });
  }
}

const secAllBtn = () => `<button class="gr-secall" data-secall="1" title="${H(U('Alle Abschnitte zu- oder aufklappen'))}">${icn('chevrons-down-up')}<span>${U('Alles zuklappen')}</span></button>`;
function secToggleAll(btn) {
  const secs = [...document.querySelectorAll('.gr-ch .gr-sec')], close = secs.some(x => !x.classList.contains('closed'));
  secs.forEach(x => x.classList.toggle('closed', close));
  btn.querySelector('span').textContent = close ? U('Alles aufklappen') : U('Alles zuklappen');
}
function progHTML(pr) {
  const p = pct(pr.passed, pr.total);
  if (cur?.vocab) {
    const scored = pr.total !== cur.exercises.length ? (pr.total === 1 ? ' gewerteter Übung' : ' gewerteten Übungen') : '';
    return `<span>${pr.passed} von ${pr.total}${scored} bestanden</span><span class="gr-bar"><i style="width:${p}%"></i></span><span>ab ${Math.round(PASS * 100)} %</span>`;
  }
  return `${ring(p)}<span>${U('<b>%1 von %2</b> Übungen bestanden', pr.passed, pr.total)}<br>${pr.passed === pr.total ? U('Kapitel geschafft! 🎉') : (acct() ? U('Ergebnisse werden in deinem Konto gespeichert.') : `<a href="#/g/fortschritt">${U('Wo werden meine Ergebnisse gespeichert?')}</a>`)}</span>`;
}

/* ---------- Wortschatz topics: word cards, dictionary sheet (DE/EN), forms, examples ---------- */
function renderVocabularyStudio(c, anchor) {
  const epoch=lessonEpoch, user=acct()?.id;
  const valid=()=>cur===c && epoch===lessonEpoch && acct()?.id===user && allowed(c.n);
  V().innerHTML='<div class="loading"><div class="spin"></div>Wortwelt wird geöffnet …</div>';
  window.loadVocabulary().then(()=>{
    if(!valid())return;
    window.C1_VOCAB.mount(V(),c,{
      header:vocabHeader(c),listSummary:listSummary(c),filter:vocabFilter(),onHome:wireVocab,
      worldCard:weltCard(c),
      practice:panel => mountC1Practice(c, panel, valid),
      pass:PASS,best:id=>best(c.n,id),toast:t=>typeof toast==='function'&&toast(t),say:t=>talk(t),
      record:a=>{if(valid()){record(a);bestCache=null;}},
      cards:entries=>{if(valid()&&typeof createVocabularyDeck==='function')return createVocabularyDeck(c,entries)}
    });
    jump(anchor);
  }).catch(()=>{if(valid())V().innerHTML='<div class="empty"><p>Die Wortwelt konnte nicht geladen werden.</p><button class="btn" onclick="GRAM.refresh()">Erneut versuchen</button></div>'});
}
const VPOS = { expr: 'Wendung', n: 'Nomen', v: 'Verb', adj: 'Adjektiv', adv: 'Adverb', w: 'Fragewort', intj: 'Gruß', num: 'Zahl', prep: 'Präposition', pron: 'Pronomen', conj: 'Konjunktion' };
const vlabel = x => (x.ar ? x.ar + ' ' : '') + x.w;
function vsub(x) {
  if (x.formsText !== undefined) return x.formsText;
  if (x.ps === 'n') return x.pf ? 'nur Plural' : x.sg ? 'nur Singular' : x.pl ? (x.pl === x.w ? 'die ' + x.pl + ' (gleich)' : 'die ' + x.pl) : '';
  if (x.ps === 'v') return 'er/sie ' + x.pres[2];
  if (x.ps === 'adj' && x.comp) return x.comp + ' · ' + x.sup;
  return VPOS[x.ps] || '';
}
function vforms(x) {     // every form of the word, to mark it in the example sentences
  const f = new Set([x.w, x.pl, x.prt, x.pp, x.comp, x.sup && x.sup.replace(/^am /, '')].filter(Boolean));
  (x.pres || []).forEach(p => f.add(p.split(' ')[0]));
  if (x.prt) f.add(x.prt.split(' ')[0]);
  if (x.ps === 'n') { f.add(x.w + 'n'); f.add(x.w + 's'); if (x.pl) f.add(x.pl + 'n'); }
  if (x.ps === 'adj') [...f].forEach(b => ['e', 'en', 'er', 'es', 'em'].forEach(e => f.add(b + e)));
  if (x.ps === 'v') { const st = x.w.replace(/n$/, ''); ['e', 'st', 't', 'en', 'te', 'test', 'ten', 'tet'].forEach(e => f.add(st.replace(/e$/, '') + e)); }
  return new Set([...f].map(w => w.toLowerCase()));
}
function vmark(x, sent) {
  const f = vforms(x), sep = x.pres && / /.test(x.pres[2]) ? x.pres[2].split(' ')[1] : '';
  const toks = sent.split(/([A-Za-zÄÖÜäöüß]+)/);
  const hasVerb = toks.some(t => f.has(t.toLowerCase()));
  let lastWord = -1; toks.forEach((t, k) => { if (/^[A-Za-zÄÖÜäöüß]+$/.test(t)) lastWord = k; });
  return toks.map((t, k) => !/^[A-Za-zÄÖÜäöüß]+$/.test(t) ? H(t) : (f.has(t.toLowerCase()) || (sep && hasVerb && k === lastWord && t === sep)) ? `<mark>${H(t)}</mark>` : H(t)).join('');
}
// plural as in a learner's word list: -n, ¨-er, -s, Pl., Sg.
function plNote(x) {
  if (x.formsText !== undefined) return '';
  if (x.ps !== 'n') return '';
  if (x.pf) return 'Pl.'; if (x.sg || !x.pl) return 'Sg.'; if (x.pl === x.w) return '-';
  const uml = w => w.replace(/(au|a|o|u)(?=[^aouäöü]*$)/i, m => ({ au: 'äu', a: 'ä', o: 'ö', u: 'ü', Au: 'Äu', A: 'Ä', O: 'Ö', U: 'Ü' })[m] || m);
  if (x.pl.startsWith(x.w)) return '-' + x.pl.slice(x.w.length);
  const u = uml(x.w); if (x.pl.startsWith(u)) return '¨-' + x.pl.slice(u.length);
  return 'die ' + x.pl;
}
const VKKEY = 'gd_vknown';
function known(n) { try { return new Set((JSON.parse(localStorage.getItem(VKKEY) || '{}') || {})[n] || []); } catch (e) { return new Set(); } }
function setKnown(n, set) { try { const all = JSON.parse(localStorage.getItem(VKKEY) || '{}') || {}; all[n] = [...set]; localStorage.setItem(VKKEY, JSON.stringify(all)); } catch (e) {} }
const vdisp = x => x.d || (x.refl ? 'sich ' + x.w : x.w);
function vocabHeader(c) {
  const cards = practiceLevel(c.n);
  return `<div class="vocab-meta"><a href="#/v">← Wortschatz</a><span>${H(c.level)} · Thema ${topicNo(c.n)}</span></div>
   <h1 class="vocab-title">${H(c.title)}</h1>
   <nav class="vocab-nav" aria-label="Im Thema">
    <a href="#/v/${c.n}/grs-l" data-vjump="grs-l"${cards?'':' aria-current="location"'}>Wortliste <span>${c.words.length}</span></a>
    ${cards ? `<a href="#/v/${c.n}/grs-k" data-vjump="grs-k" aria-current="location">Lernkarten</a>` : ''}
    <a href="#/v/${c.n}/grs-u" data-vjump="grs-u">Übungen <span>${c.exercises.length}</span></a>
   </nav>`;
}
function listSummary(c) {
  return `<summary><strong>Wortliste</strong><span>${c.words.length} Wörter</span>
    <span class="vk-disclose"><span>Aufklappen</span><span>Zuklappen</span>${icn('chevron-down')}</span></summary>`;
}
function vocabFilter() {
  return `<label class="vocab-search">${icn('search')}<input type="search" placeholder="Wort suchen · DE / EN" aria-label="Wort auf Deutsch oder Englisch suchen" autocomplete="off" data-vfilter></label><span class="vocab-results" role="status"></span>`;
}
// The school header may wrap to several lines. Keep shortcuts just below it.
let headerObserver;
function sizeVocabNav() {
  const header = document.querySelector('body > header');
  if (!header || headerObserver) return;
  const resize = () => document.documentElement.style.setProperty('--vocab-header', header.offsetHeight + 'px');
  resize();
  if (window.ResizeObserver) {
    headerObserver = new ResizeObserver(resize);
    headerObserver.observe(header);
  }
}
function activeVocabSection(section) {
  if (!cur?.vocab) return;
  const nav = V().querySelector('.vocab-nav'), exercises = $('grs-u');
  if (!nav || !exercises) return;
  const cards = $('grs-k'), list = $('grs-l');
  if (!section) {
    const top = nav.getBoundingClientRect().bottom, bounds = exercises.getBoundingClientRect();
    if (list.getBoundingClientRect().top >= top - 1 && bounds.bottom <= window.innerHeight) return;
    const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    // Changing rounds can shift the focused exercise down as the page shrinks.
    const margin = exercises.contains(document.activeElement) ? Math.max(24, (window.innerHeight - top) / 3) : 24;
    if (atEnd || bounds.top <= top + margin) section = 'grs-u';
    else section = cards && (!list.open || cards.getBoundingClientRect().top <= top + 24) ? 'grs-k' : 'grs-l';
  }
  const current = section === 'grs-l' ? nav.firstElementChild : section === 'grs-k' ? nav.querySelector('[data-vjump="grs-k"]') : nav.lastElementChild;
  if (!current.hasAttribute('aria-current')) {
    nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
    current.setAttribute('aria-current', 'location');
  }
}
function wireVocab() {
  sizeVocabNav();
  const root = V().querySelector('.vocab-chapter'), field = root.querySelector('[data-vfilter]');
  const list = root.querySelector('#grs-l');
  list.ontoggle = () => {
    if (!list.isConnected || !cur?.vocab) return;
    if (list.open) activeVocabSection('grs-l');
    else {
      activeVocabSection();
      if (location.hash === hashOf(cur.n) + '/grs-l') history.replaceState(history.state, '', hashOf(cur.n));
    }
  };
  // C1 restores focus here when its full-screen round closes.
  root.querySelector('#grs-u').onfocus = () => activeVocabSection('grs-u');
  const normalize = text => text.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  const entries = [...root.querySelectorAll('.vk-we')].map(el => [el, normalize(el.querySelector('.vk-wt').textContent + ' ' + el.dataset.search)]);
  field.oninput = () => {
    activeVocabSection('grs-l');
    const q = normalize(field.value.trim());
    let count = 0;
    for (const [el, text] of entries) {
      el.hidden = !text.includes(q);
      if (!el.hidden) count++;
    }
    root.querySelectorAll('.vk-wr,.vk-wg').forEach(el => el.hidden = !el.querySelector('.vk-we:not([hidden])'));
    root.querySelector('.vocab-results').textContent = q ? (count ? count + ' Treffer' : 'Keine Treffer') : '';
  };
  icons();
}
function wentry(x, kn) {
  const pn = plNote(x), cls = x.ar && !x.pf ? x.ar : x.pf ? 'die' : 'x';
  return `<span class="vk-we ${cls}${kn.has(x.w) ? ' known' : ''}" data-vw="${H(x.w)}" data-search="${H([x.w, x.pl, ...x.en].join(' '))}">
    <button type="button" class="vk-mk" data-mk="${H(x.w)}" title="Kenne ich" aria-label="${H(x.w)} kenne ich" aria-pressed="${kn.has(x.w)}"><span>${icn('check')}</span></button>
    <button type="button" class="vk-open"><span class="vk-wt">${x.ar ? `<span class="vk-ar">${H(x.ar)}</span> ` : ''}<b>${H(vdisp(x))}</b>${pn ? `<span class="vk-pn">, ${H(pn)}</span>` : ''}</span><span lang="en">${H(x.en.slice(0,2).join(' · '))}</span></button>
  </span>`;
}
function wordList(c) {
  const kn = known(c.n), byW = Object.fromEntries(c.words.map(x => [x.w, x]));
  return c.wordlist.map(g => `<div class="vk-wg"><h3>${H(g.h)}</h3>${g.rows.map(r => `<div class="vk-wr${r.length > 1 ? ' pair' : ''}">${r.map(w => {
    const x = byW[w] || byW[w.replace(/^(der|die|das|sich) /, '')];
    return x ? wentry(x, kn) : '';
  }).join('')}</div>`).join('')}</div>`).join('');
}
function markBar(c) {
  const kn = known(c.n), n = c.words.filter(x => kn.has(x.w)).length;
  return `<span><b>${n}</b> von ${c.words.length} bekannt</span>
    <button class="btn sm" data-lk="1"${n === c.words.length ? ' disabled' : ''}>${icn('layers')} Unbekannte als Lernkarten (${c.words.length - n})</button>`;
}
// selecting words for flashcards
let vsel = new Set(), vselOn = false;
function selBar(c) {
  if (!vselOn) return `<button class="btn sm" data-vs="1">${icn('square-check')} Lernkarten auswählen</button>`;
  return `<span class="vk-seln"><b>${vsel.size}</b> ${vsel.size === 1 ? 'Wort' : 'Wörter'} ausgewählt</span><button class="btn sm" data-vsa="1">Alle</button><button class="btn sm" data-vsn="1">Keine</button>
    <button class="btn sm primary" data-vsc="1"${vsel.size ? '' : ' disabled'}>${icn('layers')} Als Lernkarten</button><button class="btn sm" data-vs="0">Fertig</button>`;
}
function selPaint() {
  document.querySelectorAll('#vkwl [data-vw]').forEach(el => {
    const selected = vsel.has(el.dataset.vw), button = el.querySelector('.vk-open');
    el.classList.toggle('picked', selected);
    if (vselOn) button.setAttribute('aria-pressed', String(selected));
    else button.removeAttribute('aria-pressed');
  });
  const wl = $('vkwl'); if (wl) wl.classList.toggle('selmode', vselOn);
  const bar = $('vksel');
  if (bar) {
    const focused = bar.contains(document.activeElement) && document.activeElement;
    bar.innerHTML = selBar(cur);
    bar.classList.toggle('on', vselOn);
    if (focused) bar.querySelector(focused.hasAttribute('data-vsn') ? '[data-vsn]' : 'button')?.focus({preventScroll:true});
  }
  icons();
}
async function deckFrom(c, words, label) {
  if (c.practiceEntries) return createVocabularyDeck(c, b2Cards(c, words));
  if(typeof requireFeature==='function'&&!requireFeature('cards'))return;
  const user=acct()?.id, hash=location.hash;
  try{if(typeof ensureCore==='function')await ensureCore()}catch{if(typeof toast==='function')toast('Wörterbuch konnte nicht geladen werden. Bitte erneut versuchen.');return}
  if(user!==acct()?.id||hash!==location.hash)return;
  if (typeof decks === 'undefined' || typeof newCard !== 'function' || typeof WIDX === 'undefined') { if (typeof toast === 'function') toast('Lernkarten sind gerade nicht verfügbar.'); return; }
  const name = `Wortschatz ${c.level} · ${c.title}${label ? ' · ' + label : ''}`;
  const ws = words.map(w => WIDX.has(w) ? E[WIDX.get(w)].w : WIDX.has(w + '¹') ? w + '¹' : null).filter(Boolean);
  if (!ws.length) { if (typeof toast === 'function') toast('Diese Wörter gibt es nicht als Lernkarten.'); return; }
  let did = Object.keys(decks).find(d => decks[d].name === name);
  if (!did) { did = (typeof uid === 'function' ? uid() : String(Date.now())); decks[did] = { name, cards: {}, created: Date.now() }; }
  let added = 0; ws.forEach(w => { if (!decks[did].cards[w]) { decks[did].cards[w] = newCard(); added++; } });
  if (typeof saveDecks === 'function') saveDecks();
  if (typeof toast === 'function') toast(added ? `${added} Lernkarten im Stapel „${name}“` : 'Diese Wörter sind schon im Stapel.');
  location.hash = '#/study/' + did;
}
// unknown words -> a flashcard deck in "Karten" (only words the big dictionary has)
function toCards(c) {
  const kn = known(c.n), ws = c.words.filter(x => !kn.has(x.w)).map(x => x.w);
  if (!ws.length) { if (typeof toast === 'function') toast('Alle Wörter sind markiert – super!'); return; }
  deckFrom(c, ws, '');
}
function vocabClick(t) {
  const vs = t.closest('[data-vs]'); if (vs) { vselOn = vs.dataset.vs === '1'; if (!vselOn) vsel.clear(); selPaint(); return true; }
  const vsa = t.closest('[data-vsa]'); if (vsa) { document.querySelectorAll('#vkwl [data-vw]').forEach(el => { if (!el.hidden) vsel.add(el.dataset.vw); }); selPaint(); return true; }
  const vsn = t.closest('[data-vsn]'); if (vsn) { vsel.clear(); selPaint(); return true; }
  const vsc = t.closest('[data-vsc]'); if (vsc) { if (vsel.size) { const ws = [...vsel]; vsel.clear(); vselOn = false; selPaint(); deckFrom(cur, ws, 'Auswahl'); } return true; }
  const mk = t.closest('[data-mk]');
  if (mk) { const n = cur.n, kn = known(n), w = mk.dataset.mk; kn.has(w) ? kn.delete(w) : kn.add(w); setKnown(n, kn);
    document.querySelectorAll('#vkwl [data-mk]').forEach(button => {
      if (button.dataset.mk !== w) return;
      button.setAttribute('aria-pressed', String(kn.has(w)));
      button.closest('.vk-we').classList.toggle('known', kn.has(w));
    });
    const bar = $('vkbar'); if (bar) { bar.innerHTML = markBar(cur); icons(); } return true; }
  const lk = t.closest('[data-lk]'); if (lk) { toCards(cur); return true; }
  const pw = vselOn && t.closest('#vkwl [data-vw]'); if (pw) { const w = pw.dataset.vw; vsel.has(w) ? vsel.delete(w) : vsel.add(w); selPaint(); return true; }
  return false;
}
/* Interactive worlds open over the whole screen from their chapters or dedicated links. */
const WELTEN = {
  201: { entry: 'seedorf', src: 'grammatik/seedorf/index.html?v=4029b2b2', bild: 'assets/seedorf/karte.webp', title: 'Willkommen in Seedorf',
    text: ['Entdecken Sie im Dorf 50 Wörter mit Ton und üben Sie in zehn Spielen.', 'Explore 50 words with audio in the village and practise in ten games.'],
    btn: ['Ins Dorf gehen', 'Enter the village'], note: ['Beim ersten Besuch empfehlen wir WLAN.', 'Wi-Fi is best for your first visit.'] },
  261: { entry: 'haus-linde', preview: 'assets/haus-linde-preview.jpg', grantPath: '/worlds/alltag', title: 'Alltag im Haus Linde',
    text: ['Entdecken Sie 85 Wörter an 13 Orten und lösen Sie den Fall in zehn Spielen.', 'Explore 85 words in 13 locations and solve the case in ten games.'],
    btn: ['Haus Linde betreten', 'Enter Haus Linde'] },
};
const weltCard = c => { const w = WELTEN[c.n], i = en() ? 1 : 0, picture = w?.bild || w?.preview; return !w ? '' : `<section class="gr-welt" aria-label="${H(w.title)}"${i ? ' lang="en"' : ''}>
    ${picture ? `<button type="button" class="gr-welt-pic" data-welt="${c.n}" tabindex="-1" aria-hidden="true"><img src="${picture}" alt="" width="1200" height="600" decoding="async"></button>` : ''}
    <div class="gr-welt-txt"><h2 lang="de">${H(w.title)}</h2><p>${H(w.text[i])}</p><button type="button" class="btn primary" data-welt="${c.n}">${icn('play')} ${H(w.btn[i])}</button>${w.note ? `<small>${H(w.note[i])}</small>` : ''}${w.grantPath ? '<p role="status" data-welt-status></p>' : ''}</div></section>`; };
async function openWelt(n) {
  const w = WELTEN[n]; if (!w || !cur || cur.n !== n || document.querySelector('dialog[data-welt-frame]')) return;
  const chapter = cur, previous = document.activeElement, scroll = document.body.style.overflow;
  let src = w.src;
  if (w.grantPath) {
    const button = V().querySelector(`button[data-welt="${n}"]`);
    const status = V().querySelector('[data-welt-status]');
    if (!button || !status || button.disabled) return;
    button.disabled = true;
    status.textContent = en() ? 'Opening Haus Linde …' : 'Haus Linde wird geöffnet …';
    try {
      const worker = new URL(APP_CONFIG.workerUrl);
      const response = await fetch(new URL(w.grantPath, worker), {
        credentials: 'omit', cache: 'no-store',
      });
      if (!response.ok) throw Error('Unavailable');
      const url = new URL((await response.json()).url);
      if (url.origin !== worker.origin || !url.pathname.startsWith(w.grantPath + '/')) throw Error('Invalid world URL');
      src = url.href;
    } catch {
      status.textContent = en() ? 'Haus Linde could not be opened. Please try again.' : 'Haus Linde konnte nicht geöffnet werden. Bitte versuchen Sie es erneut.';
      return;
    } finally {
      button.disabled = false;
    }
    if (cur !== chapter || !status.isConnected || document.querySelector('dialog[data-welt-frame]')) return;
    status.textContent = '';
  }
  const d = document.createElement('dialog'); d.dataset.weltFrame = n; d.setAttribute('aria-label', w.title);
  d.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#a9c8dd';
  const f = document.createElement('iframe'); f.title = w.title; f.src = src; f.allow = 'autoplay; fullscreen'; f.style.cssText = 'display:block;width:100%;height:100%;border:0';
  // going back in the browser leaves the world too, never the page behind it
  const close = () => { removeEventListener('hashchange', close); off(); if (d.open) d.close(); d.remove(); document.body.style.overflow = scroll; previous?.focus?.({ preventScroll: true }); };
  // a list that did not come is forgotten, so the frame's next question asks the Worker again
  const ask = e => { if (e.source === f.contentWindow && e.data?.type === 'werkstatt-ready') filmAudio(n).then(l => { if (!l) filmAudioLists.delete(n); }); };
  addEventListener('message', ask); const unhook = sceneFrameMessages(n, f, close), off = () => { removeEventListener('message', ask); unhook(); };
  addEventListener('hashchange', close); d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  if (w.grantPath) {
    const bar = document.createElement('header');
    bar.style.cssText = 'height:44px;display:flex;align-items:center;justify-content:flex-end;padding:0 .5rem;background:var(--card)';
    const exit = document.createElement('button');
    exit.type = 'button'; exit.className = 'btn sm'; exit.textContent = en() ? 'Close' : 'Schließen';
    exit.addEventListener('click', close); bar.append(exit); d.append(bar);
    f.style.height = 'calc(100% - 44px)';
    f.referrerPolicy = 'no-referrer';
  }
  d.append(f); document.body.append(d); d.showModal(); document.body.style.overflow = 'hidden'; f.focus();
  if (n === 201) villageFeedback(d, f, n);
}
// The A1 village covers the whole screen, so it gets a button of its own. It reports what was on screen in the village.
async function villageFeedback(dialog, frame, n) {
  const m = await feedbackModule().catch(() => null); if (!m || !dialog.isConnected) return;
  const button = m.link(document, feedbackAt(n).lang, () => {
    const w = frame.contentDocument, shown = s => { const el = w?.querySelector(s); return el && !el.closest('[hidden]') ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };
    m.openFeedback(document, { ...feedbackAt(n), build:appBuild(), area:'game', section:'Seedorf village', spot:'',
      item:shown('#f-text') || shown('#w-de') || (shown('#dorfplan h2') && 'Dorfplan') || (shown('#b-hilfe') && 'Formular') || '',
      label:w?.querySelector('#m-ueben')?.getAttribute('aria-pressed') === 'true' ? 'Üben' : 'Entdecken', text:shown('#w-satz') }, window.APP_CONFIG);
  });
  button.style.cssText = 'position:absolute;left:max(72px,calc(env(safe-area-inset-left) + 72px));top:max(14px,env(safe-area-inset-top));z-index:1;background:var(--card,#fff)';
  dialog.append(button);
}
// New B2 topics are constructed from the learner's Wortlabor set. The full
// headword is the key, so variants such as der/die Angeklagte stay separate.
function b2Audio(key) { return 'grammatik/wortlabor/b2/audio/' + key[0] + '/' + key + '.mp3'; }
function b2Topic(topic) {
  const {id:n, title, words:items, intro, hero, tips, kicker} = topic;
  const unmark = s => s.replace(/[\[\]]/g, '');
  const phrase = w => w.pair.slice(0, 2).join(' ');
  const group = w => w.group || w.section;
  const words = items.map(w => ({
    w:w.h, d:w.ar ? w.w : w.h, ar:w.ar, ps:w.ps, formsText:w.forms, en:[w.en],
    note:w.note, au:b2Audio(w.clips[0]), ex:[[phrase(w), w.pair[2]], [unmark(w.talk[2]), w.talk[3]]]
  }));
  const wordlist = [...new Set(items.map(group))].map(h => {
    const subset = items.filter(w => group(w) === h);
    return {h, rows:subset.map(w => [w.h]), box:subset.slice(0, 2).map(w => w.talk[2].replace(/\[([^\]]+)\]/g, '{b:$1}'))};
  });
  const draw = (arr, count = 6) => shuffle(arr).slice(0, count);
  // Match only unique left/right strings, avoiding related terms in the same round.
  const distinct = (left, right) => {
    const seen = new Set(), group = [];
    for (const w of shuffle(items)) {
      const l = left(w), r = right(w);
      if (seen.has(l) || seen.has(r) || group.some(v => w.avoid?.includes(items.indexOf(v)))) continue;
      seen.add(l); seen.add(r); group.push(w);
      if (group.length === 6) break;
    }
    return group.map(w => ({l:left(w), r:right(w)}));
  };
  const gap = s => s.replace(/\[([^\]]+)\]/g, '[[$1]]');
  const answers = w => [...new Set(items.filter(v => v.en === w.en).flatMap(v => [v.h, ...(v.accepted || [])]))];
  const exercises = [
    {id:'1', type:'match', title:'Was bedeutet das?', instr:'Ordnen Sie den deutschen Ausdrücken die englischen Bedeutungen zu.',
      gen:() => distinct(w => w.h, w => w.en)},
    {id:'2', type:'match', title:'Wortverbindungen', instr:'Welche Wortgruppe passt zur englischen Übersetzung?',
      gen:() => distinct(phrase, w => w.pair[2])},
    {id:'3', type:'fill', title:'Die richtige Form', instr:'Ergänzen Sie den Ausdruck in der passenden Form. Achten Sie auf getrennte Verbteile.',
      gen:() => draw(items.filter(w => w.ps === 'v')).map(w => '(' + w.h + ') ' + gap(w.story[0]))},
    {id:'4', type:'choice', title:'Zwischen den Zeilen', instr:'Lesen Sie den kurzen Text und wählen Sie die passende Antwort.',
      gen:() => draw(items.filter(w => !/[()]/.test(w.story.slice(2).join('')))).map(w => unmark(w.story[0]) + ' ' + w.story[1] + ' ((' + w.story.slice(2).join('|') + '))')},
    {id:'5', type:'fill', title:'Im Gespräch', instr:'Ergänzen Sie die Antwort. Die englische Bedeutung steht in Klammern.',
      gen:() => draw(items).map(w => '(' + w.en.replace(/[()]/g, '') + ') ' + w.talk[0] + '\n' + gap(w.talk[2]))},
    {id:'6', type:'type', title:'Auf Deutsch, bitte!', instr:'Schreiben Sie den deutschen Ausdruck aus der Liste. Ergänzen Sie bei Nomen den Artikel, wenn er angegeben ist.',
      gen:() => draw(items).map(w => ({q:'[' + w.en + ']', pre:'', end:'', ok:answers(w)}))},
    {id:'m1', more:true, type:'choice', title:'Was passt zur Szene?', instr:'Lesen Sie den Hinweis zum Foto. Wählen Sie den passenden Ausdruck.',
      gen:() => draw(items).map(w => {
        const other = draw(items.filter((v,i) => v !== w && !w.avoid?.includes(i)), 2);
        return '{p:' + w.h + '|' + w.en + '} ' + w.tip + ' ((' + [w,...other].map(v => v.h).join('|') + '))';
      })},
    {id:'m2', more:true, type:'match', title:'Mit eigenen Worten', instr:'Ordnen Sie jedem Ausdruck die passende Erklärung aus der Fotoszene zu.',
      gen:() => distinct(w => w.h, w => w.note)},
    {id:'m3', more:true, type:'fill', title:'Den Kontext nutzen', instr:'Ergänzen Sie den passenden Ausdruck in der richtigen Form.',
      gen:() => draw(items.filter(w => w.ps !== 'v')).map(w => '(' + w.en.replace(/[()]/g, '') + ') ' + gap(w.story[0]))},
    {id:'m4', more:true, type:'type', title:'Den Ausdruck vervollständigen', instr:'Schreiben Sie nur den fehlenden zweiten Teil der Wortverbindung.',
      gen:() => draw(items).map(w => ({q:'[' + w.pair[2] + ']', pre:w.pair[0], end:'', ok:[w.pair[1]]}))}
  ];
  const speak = {intro:'Antworten Sie laut auf die Frage. Verwenden Sie den angegebenen Ausdruck und vergleichen Sie dann mit dem Vorschlag.',
    gen:() => draw(items, 8).map(w => ({cue:[['n','message-circle',w.talk[0]],['arr'],['d','mic',w.h]], say:unmark(w.talk[2])}))};
  return {n, level:'B2', group:'Wortschatz B2', vocab:true, title, kicker, intro, hero, tips, words, wordlist,
    practiceEntries:items, exercises, speak, understand:[], examples:[]};
}
function b2Cards(c, keys) {
  const wanted = new Set(keys);
  return c.practiceEntries.filter(w => wanted.has(w.h)).map(w => ({
    version:2, b2:true, id:c.n + '-' + w.clips[0], display:w.h, term:w.ar ? w.w : w.h, article:w.ar, pos:w.ps,
    variants:w.accepted, en:[w.en], forms:w.forms ? [w.forms] : [], photo:w.photo, by:w.by, audio:w.clips[0],
    examples:[{de:w.talk[2].replace(/[\[\]]/g,''), en:w.talk[3]}]
  }));
}
function b2Sheet(c, k) {
  const list = c.practiceEntries, w = list[k];
  const link = i => {
    const name = list[(k + i + list.length) % list.length].h;
    return `<button class="btn sm" data-word="${H(name)}" onclick="GRAM.voc.open(${c.n},this.dataset.word)">${i < 0 ? icn('arrow-left') : ''}${H(name)}${i > 0 ? icn('arrow-right') : ''}</button>`;
  };
  const play = (j, label) => `<button class="gr-say sm" aria-label="${H(label)}" onclick="GRAM.voc.b2Play(${c.n},${k},${j},this)">${icn('volume-2')}</button>`;
  const line = (s, en, j) => `<div class="vk-exr"><div class="de"><span>${H(s).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>')}</span>${play(j,'Anhören')}</div><div class="en" lang="en">${H(en)}</div></div>`;
  openSheet(`<div class="vk-sh" style="overflow-wrap:anywhere">
    <div class="vk-shw ${H(w.ar || 'x')}" style="padding-right:2.6rem"><b>${H(w.h)}</b> ${play(0,'Aussprache anhören')}</div>
    <div class="vk-meta">${H(VPOS[w.ps])} · ${H(w.group || w.section)}</div>
    ${w.forms ? `<div class="vk-fm">${H(w.forms)}</div>` : ''}
    <div class="vk-tr"><span class="lab">EN</span><b lang="en">${H(w.en)}</b></div>
    <img src="grammatik/wortlabor/b2/photos/${Number(w.photo)}.jpeg" alt="${H(w.tip)}" style="width:100%;max-height:225px;object-fit:contain;border-radius:12px">
    <p class="vk-note">${play(4,'Erklärung anhören')}<span>${H(w.note)}</span></p>
    <div class="vk-exs">${line(w.pair.slice(0,2).join(' '),w.pair[2],1)}${line(w.talk[0],w.talk[1],2)}${line(w.talk[2],w.talk[3],3)}</div>
    <div class="vk-shf">${link(-1)}${link(1)}<button class="btn sm primary" onclick="closeSheet()">Fertig</button></div>
    <p class="vk-cred">Foto von <a href="https://www.pexels.com/photo/${Number(w.photo)}/" target="_blank" rel="noopener">${H(w.by)} · Pexels</a> · Stimme von Piper (Thorsten)</p>
  </div>`);
  icons();
}

// Only the authorised chapter supplies the headwords. The player has its own
// local completion history and never records a grade in the main course.
const practiceLevel = n => n >= 201 && n <= 216 ? 'a1' : n >= 221 && n <= 233 ? 'a2' : n >= 241 && n <= 250 ? 'b1' : n >= 261 && n <= 273 ? 'c1' : b2Practice(n) ? 'b2' : '';
function c1PracticeAnswers(source, h) {
  const answers = new Set(source.variants || []);
  if (source.article === 'der/die') answers.add('die ' + source.term.split(' / ').pop());
  if (h.includes('trinken/saufen')) ['trinken wie ein Loch','saufen wie ein Loch'].forEach(x=>answers.add(x));
  if (h.includes('gelb/grün')) ['gelb vor Neid werden','grün vor Neid werden'].forEach(x=>answers.add(x));
  if (h.includes('π')) ['die Kreiszahl Pi','die Kreiszahl'].forEach(x=>answers.add(x));
  const expanded = text => text.replaceAll('jmdn.', 'jemanden').replaceAll('jmdm.', 'jemandem')
    .replaceAll('jmds.', 'jemandes').replaceAll('jmd.', 'jemand').replaceAll('etw.', 'etwas')
    .replaceAll('Etw.', 'Etwas').replace(/\s*\/\s*/g, ' oder ');
  if (h.includes('etw.') || h.toLowerCase().includes('jmd')) {
    answers.add(expanded(h));
    for (const label of ['etw.', 'jmdn.']) {
      const variant = h.replace(/etw\. ?\/ ?jmdn\./, label);
      answers.add(variant); answers.add(expanded(variant));
    }
    if (source.pos === 'verb') answers.add(h.replace(/^(?:etw\.\s*\/\s*jmdn\.|etw\.|jmdn\.|jmdm\.)\s+/i, ''));
  }
  answers.delete(h);
  return [...answers];
}
async function mountC1Practice(c, panel, valid) {
  // Only the approved live chapter supplies headwords, articles and progress keys.
  if (!panel || !valid() || practiceLevel(c.n) !== 'c1') return;
  const version = '747d0bbf9bf8';
  const current = () => valid() && panel.isConnected && V().contains(panel);
  try {
    const res = await fetch('grammatik/wortlabor/c1/sets/' + c.n + '.json?v=' + version);
    if (!res.ok) throw Error('Missing C1 practice');
    const data = await res.json();
    const keys = JSON.stringify(c.words.map(w => [w.id, w.term, w.article]));
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(keys));
    const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
    if (!current()) return;
    if (data.fingerprint !== hash || data.words.length !== c.words.length) throw Error('Chapter changed');
    const identity = {};
    const words = c.words.map((source, i) => {
      const {avoid, ...activity} = data.words[i];
      const dual = source.article === 'der/die';
      const ar = dual ? 'der' : source.article || (activity.ps === 'n' ? 'die' : '');
      const h = ((ar ? ar + ' ' : '') + (dual ? source.term.split(' / ')[0] : source.term)).trim();
      identity[c.n + '-' + i] = {key:source.id, answers:c1PracticeAnswers(source, h), avoid};
      return {...activity, w:source.term, ar, h};
    });
    const chapter = {id:c.n, title:c.title, words};
    const frame = document.createElement('iframe');
    frame.id = 'vk-practice';
    frame.title = 'Wortschatz üben · ' + c.title;
    frame.allow = "microphone 'self'";
    frame.style.cssText = 'display:block;width:100%;height:645px;border:0';
    frame.practice = {
      viewer: acct()?.id || 'guest', chapter, identity,
      valid: () => frame.isConnected && valid() && V().querySelector('#vk-practice') === frame
    };
    frame.src = 'grammatik/wortlabor/c1/index.html?v=' + version;
    panel.append(frame);
  } catch {
    if (!current()) return;
    const retry = document.createElement('button');
    retry.className = 'vw-button vw-secondary';
    retry.textContent = 'Übungen erneut laden';
    retry.onclick = () => { retry.remove(); mountC1Practice(c, panel, valid); };
    panel.append(retry);
  }
}
function mountPractice(c) {
  const frame = V().querySelector('#vk-practice');
  if (!frame || !practiceLevel(c.n) || practiceLevel(c.n) === 'c1') return;
  frame.practice = {
    id:c.n, title:c.title, viewer:acct()?.id || 'guest',
    entries:c.practiceEntries,
    words:c.words.map(({w,ps,ar}) => ({w,ps,ar:ar || ''}))
  };
  frame.addEventListener('practice-ready', () => {
    if (cur !== c || !frame.isConnected) return;
    V().querySelectorAll('[data-practice-image]').forEach(el => {
      const i = Number(el.dataset.practiceImage);
      if (c.words[i]) el.innerHTML = frame.drawWord(i);
    });
  });
  frame.src = 'grammatik/wortlabor/' + practiceLevel(c.n) + '/index.html?v=' + (c.practiceEntries ? b2PracticeVersion : 'f3e0052504e2');
}
function practiceImage(c, word) {
  const i = c?.words?.findIndex(w => w.w === word) ?? -1;
  const frame = V().querySelector('#vk-practice');
  // The chapter HTML is assembled before its iframe is attached.
  const entry = c?.practiceEntries?.[i];
  if (entry) return `<img src="grammatik/wortlabor/b2/photos/${Number(entry.photo)}.jpeg" alt="${H(entry.tip)}" decoding="async">`;
  if (i < 0 || !frame) return c?.pic?.(word) || '';
  return frame.drawWord ? frame.drawWord(i) : `<span data-practice-image="${i}">${c.pic?.(word) || ''}</span>`;
}
function renderVocab(c) {
  vsel = new Set(); vselOn = false;
  for (const x of c.exercises) if (x.gen) x.items = x.gen();
  if (c.speak && c.speak.gen) c.speak.items = c.speak.gen();
  const pr = chapterProgress(c);
  V().innerHTML = `<article lang="de" class="gr-ch vk vocab-chapter${c.practiceEntries ? ' vk-b2' : ''}">
   ${vocabHeader(c)}
   ${weltCard(c)}
   <details id="grs-l" tabindex="-1">
     ${listSummary(c)}
     <div class="vocab-tools">${vocabFilter()}<div class="vk-selbar" id="vksel">${selBar(c)}</div></div>
     <div id="vkwl">${wordList(c)}</div>
     ${c.practiceEntries ? `<details class="vk-practice-fold" id="grs-t"><summary>Tipps</summary><p>${H(c.intro)}</p><p><strong>${H(c.hero)}</strong></p>
       ${c.tips.map(t=>`<p>${H(t.t)}<br><em>${H(t.note)}</em></p>`).join('')}</details>` : ''}
     <div class="vk-markbar" id="vkbar">${markBar(c)}</div>
     ${c.practiceEntries ? '<details class="vocab-sources"><summary>Quellen</summary><p>Wortauswahl nach Deutsch intensiv – Wortschatz B2. Das Training (Klett), Teil B. Beispiele und Übungen von Deutschklinik. Fotos von Pexels. Deutsche Sprachausgabe mit Piper (Thorsten).</p></details>' :
      `<details class="vocab-sources"><summary>Quellen</summary><p>Übersetzungen und Formen nach <a href="https://de.wiktionary.org" target="_blank" rel="noopener">Wiktionary</a> (CC BY-SA), Beispielsätze von <a href="https://tatoeba.org" target="_blank" rel="noopener">Tatoeba</a> (CC BY 2.0 FR), Aussprache von <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>.</p></details>`}
   </details>
   ${practiceLevel(c.n) ? `<section id="grs-k" tabindex="-1" aria-label="Lernkarten"><iframe id="vk-practice" title="Wortschatz üben · ${H(c.title)}" allow="microphone 'self'" style="display:block;width:100%;height:645px;border:0"></iframe></section>` : ''}
   <section id="grs-u" tabindex="-1" aria-labelledby="vocab-exercises">
     <h2 id="vocab-exercises">Übungen</h2>
     <div class="gr-prog" id="grprog">${progHTML(pr)}</div>
     ${c.exercises.length ? `<div class="gr-round-nav">
       <label><span data-round-status aria-live="polite"></span><select data-round-select aria-label="Übungsrunde">${c.exercises.map((x,i)=>`<option value="${i}">${exLabel(c, x)} · ${H(x.title)}</option>`).join('')}</select></label>
       <button class="btn" data-round-step="-1" aria-label="Vorherige Runde">←</button>
       <button class="btn" data-round-step="1" aria-label="Nächste Runde">→</button>
     </div>` : ''}
     ${c.exercises.map(x => exHTML(x)).join('')}
     ${c.practiceEntries ? `<div class="gr-play" id="grs-m"><span>${icn('gamepad-2')} Im Spiel üben</span>
        <button class="btn sm" onclick="GRAM.practice('solo')">Allein spielen</button>
        <button class="btn sm" onclick="GRAM.practice('host')">Mit anderen spielen</button></div>` : ''}
     ${c.speak?.items?.length ? `<details class="vk-practice-fold" id="grs-s"><summary>Sprechübungen</summary>${(c.dialogs || []).map(block).join('')}${speakHTML(c.speak)}</details>` : ''}
   </section>
  </article>`;
  mountPractice(c); wire(c); wireVocab(); feedbackSpots(c);
}
function vplay(x, btn) {
  const fallback = () => talk(vlabel(x));
  if (!x.au) { fallback(); return; }
  try { const a = new Audio(x.au); if (btn) { btn.classList.add('on'); a.onended = a.onerror = () => btn.classList.remove('on'); } a.play().catch(() => { if (btn) btn.classList.remove('on'); fallback(); }); } catch (e) { fallback(); }
}
function vocabSheet(c, w) {
  if (typeof openSheet !== 'function') return;
  const list = c.words, k = Math.max(0, list.findIndex(x => x.w === w)), x = list[k] || c.words[0];
  const prev = list[(k - 1 + list.length) % list.length], next = list[(k + 1) % list.length];
  if (c.practiceEntries) return b2Sheet(c, k);
  let forms = '';
  if (x.ps === 'n') forms = x.pf ? `<span>${H(vlabel(x))}</span> <small>nur Plural</small>` : x.sg ? `<span>${H(vlabel(x))}</span> <small>meist nur Singular</small>` : `<span>${H(vlabel(x))}</span>${x.pl ? ` · <span>die ${H(x.pl)}</span> <small>Plural</small>` : ''}`;
  if (x.ps === 'adj' && x.comp) forms = `${H(x.w)} · ${H(x.comp)} · ${H(x.sup)}`;
  const verb = x.ps === 'v' ? `<div class="vk-conj"><table>${PERS.map((p, i) => `<tr><td>${p}</td><td><b>${H(x.refl ? x.pres[i] + ' ' + ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'][i] : x.pres[i])}</b></td></tr>`).join('')}</table>
    <div class="vk-tense"><p><small>Präteritum</small>er/sie ${H(x.prt)}</p><p><small>Perfekt</small>er/sie ${x.aux === 'sein' ? 'ist' : 'hat'}${x.refl ? ' sich' : ''} ${H(x.pp)}</p></div></div>` : '';
  const big = typeof WIDX !== 'undefined' && (WIDX.has(x.w) ? x.w : WIDX.has(x.w + '¹') ? x.w + '¹' : null);
  openSheet(`<div class="vk-sh">
    <div class="vk-shh"><div class="vk-sht">
      <div class="vk-shw ${x.ar && !x.pf ? x.ar : x.pf ? 'die' : 'x'}">${x.ar ? `<span class="vk-ar">${H(x.ar)}</span> ` : ''}<b>${H(vdisp(x))}</b>
        <button class="gr-say" title="Aussprache anhören" onclick="GRAM.voc.play(${c.n},${H(JSON.stringify(x.w))},this)">${icn('volume-2')}</button></div>
      <div class="vk-meta">${H(VPOS[x.ps] || '')}${x.ipa ? ` · <span class="ipa">${H(x.ipa)}</span>` : ''}</div>
      ${forms ? `<div class="vk-fm">${forms}</div>` : ''}</div></div>
    <div class="vk-tr"><span class="lab">EN</span><span>${x.en.map((e, i) => i === 0 ? `<b>${H(e)}</b>` : H(e)).join('<i>·</i>')}</span></div>
    ${verb}
    ${x.note ? `<p class="vk-note">${icn('lightbulb')}<span>${H(x.note)}</span></p>` : ''}
    ${x.ex.length ? `<h4 class="vk-h4">Beispiele</h4>` : ''}
    <div class="vk-exs">${x.ex.map(e => `<div class="vk-exr"><div class="de"><span>${vmark(x, e[0])}</span><button class="gr-say sm" title="Anhören" onclick="GRAM.voc.say(this.dataset.t)" data-t="${H(e[0])}">${icn('volume-2')}</button></div>
      <div class="en">${H(e[1])} <a class="vk-tl" href="https://tatoeba.org/de/sentences/show/${e[2]}" target="_blank" rel="noopener" title="Satz bei Tatoeba">Tatoeba</a></div></div>`).join('')}</div>
    <div class="vk-shf"><button class="btn sm" onclick="GRAM.voc.open(${c.n},'${H(prev.w)}')">${icn('arrow-left')} ${H(prev.w)}</button>
      <button class="btn sm" onclick="GRAM.voc.open(${c.n},'${H(next.w)}')">${H(next.w)} ${icn('arrow-right')}</button><span class="spacer"></span>
      ${`<a class="btn sm" href="#/w/${encodeURIComponent(big||x.w)}" onclick="closeSheet()">${icn('book-open')} Großes Wörterbuch</a>`}
      <button class="btn sm primary" onclick="closeSheet()">Fertig</button></div>
    ${x.af ? `<p class="vk-cred">Aussprache: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x.af)}" target="_blank" rel="noopener">${H(x.af)}</a> (Wikimedia Commons) · Formen: <a href="https://de.wiktionary.org/wiki/${encodeURIComponent(x.w)}" target="_blank" rel="noopener">Wiktionary</a></p>` : ''}
  </div>`);
  icons();
}

/* explanation blocks */
function block(b) {
  if (b.type === 'scenes') return `<div class="gr-cream"><h3>${H(b.title)}</h3><div class="gr-scene-grid">${b.items.map(item => `<figure class="gr-scene">${still(item.scene)}<figcaption><b>${H(item.title)}</b><p>${fmt(item.example)}</p><p class="gr-foot">${rich(item.explain || '')}</p></figcaption></figure>`).join('')}</div></div>`;
  if (b.scene) { const rest = {...b}; delete rest.scene; return `<div class="gr-concept"><figure>${still(b.scene)}</figure>${block(rest)}</div>`; }

  if (b.type === 'q3') return `<div class="gr-cream"><h3>${H(b.title)}</h3><div class="gr-q3">${b.items.map(i =>
    `<div class="gr-qc ${i.k}"><span class="gr-qi">${icn(i.icon)}</span><b class="gr-qq">${H(i.q)}</b><span class="gr-qk">${H(i.c)}</span><p>${H(i.t)}</p><p class="gr-qex">${fmt(i.ex)}</p></div>`).join('')}</div></div>`;
  if (b.type === 'slots') {
    const slot = s => `<div class="gr-slot ${s[1]}"><span>${wrapWords(s[0])}</span><small>${H(s[2])}</small></div>`;
    const arrow = `<svg viewBox="0 0 120 22"><path d="M110 4Q60 26 10 6" fill="none" stroke="var(--dat)" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#grarr2)"/><defs><marker id="grarr2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--dat)"/></marker></defs></svg>`;
    const row = r => { const i = r.findIndex(s => s[1] === 'd'); if (i < 0 || r[i + 1]?.[1] !== 'a') return `<div class="gr-slots">${r.map(slot).join('')}</div>`;
      return `<div class="gr-slots">${r.slice(0, i).map(slot).join('')}<div class="gr-pair"><div class="gr-pairin">${slot(r[i])}${slot(r[i + 1])}</div><div class="gr-give">${arrow}<span>${U('die Person bekommt die Sache')}</span></div></div>${r.slice(i + 2).map(slot).join('')}</div>`; };
    return `<div class="gr-cream"><h3>${H(b.title)}</h3>${b.rows.map(row).join('')}<p class="gr-foot">${rich(b.note)}</p></div>`;
  }
  if (b.type === 'table') {
    const keys = Object.keys(b.sets), id = 'grt' + Math.random().toString(36).slice(2, 7);
    return `<div class="gr-cream"><h3>${H(b.title)}</h3><div class="gr-tsw" data-tbl="${id}">${keys.map((k, i) => `<button class="gr-chip${i ? '' : ' on'}" data-set="${k}">${k}</button>`).join('')}</div>
      <div class="gr-tblw" id="${id}">${tableHTML(b, keys[0])}</div><p class="gr-foot" style="margin-top:.7rem">${rich(b.foot)}</p></div>`;
  }
  if (b.type === 'merk') return `<div class="gr-merk"><span class="ico">${icn('lightbulb')}</span><p><small>${U('Merksatz')}</small>${fmt(b.text)}</p></div>`;
  if (b.type === 'machine') return `<div class="gr-cream gr-mach" data-mach='${H(JSON.stringify(b))}'><h3>${H(b.title)}</h3><p class="gr-foot" style="margin:-.3rem 0 .8rem">${H(b.intro)}</p>
      <div class="gr-msw"><button class="gr-tg d" data-sw="d">${H(b.d[0])} → ${H(b.d[1])}<i class="k"></i></button><button class="gr-tg a" data-sw="a">${H(b.a[0])} → ${H(b.a[1])}<i class="k"></i></button></div>
      <div class="gr-msent"></div><div class="gr-mrule">${icn('info')}<span></span></div></div>`;
  if (b.type === 'verbs') return `<div class="gr-cream"><h3>${H(b.title)}</h3><p class="gr-pat">${H(b.pattern)}</p><div class="gr-verbs">${b.items.map(v =>
      `<div class="gr-verb"><b><span class="gw">${H(v[0])}</span></b><span class="ex">${fmt(v[1])}</span></div>`).join('')}</div></div>`;
  if (b.type === 'cards') return `<div class="gr-cream"${b.min ? ` style="--min:${b.min}"` : ''}>${b.title ? `<h3>${H(b.title)}</h3>` : ''}<div class="gr-cards2">${b.items.map(i =>
    `<div class="gr-c2 k-${i.k || 'ac'}"><span class="tt">${i.icon ? icn(i.icon) : ''}${H(i.t)}</span>${i.s ? `<span class="s">${H(i.s)}</span>` : ''}${i.p ? `<p>${rich(i.p)}</p>` : ''}${i.ex ? `<p class="ex">${fmt(i.ex)}</p>` : ''}${i.ws ? `<div class="ws">${i.ws.map(w => `<span class="gw">${H(w)}</span>`).join('')}</div>` : ''}</div>`).join('')}</div>${b.foot ? `<p class="gr-foot" style="margin-top:.7rem">${rich(b.foot)}</p>` : ''}</div>`;
  if (b.type === 'grid') return `<div class="gr-cream"><h3>${H(b.title)}</h3><div class="gr-tblw"><table class="gr-tbl gr-grid">${b.head ? `<thead><tr>${b.head.map((h, i) => `<th${i === 0 && b.label !== false ? ' class="l"' : ''}>${H(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.rows.map((r, ri) =>
    `<tr${(b.hl || []).includes(ri) ? ' class="hl"' : ''}>${r.map((c, i) => i === 0 && b.label !== false ? `<td class="l">${H(c)}</td>` : `<td>${/<\w/.test(c) ? c : fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${b.foot ? `<p class="gr-foot" style="margin-top:.7rem">${rich(b.foot)}</p>` : ''}</div>`;
  if (b.type === 'conj') { const ks = Object.keys(b.verbs);
    return `<div class="gr-cream gr-conj" data-conj="${H(JSON.stringify(b))}"><h3>${H(b.title)}</h3>${b.intro ? `<p class="gr-foot" style="margin:-.3rem 0 .7rem">${rich(b.intro)}</p>` : ''}<div class="gr-cv">${ks.map((k, i) => `<button class="gr-chip${i ? '' : ' on'}" data-verb="${H(k)}">${H(k)}</button>`).join('')}</div><div class="gr-conjt"></div><p class="gr-cnote"></p></div>`; }
  if (b.type === 'reflist') { const id = 'grl' + Math.random().toString(36).slice(2, 7);
    return `<div class="gr-cream gr-ref"><h3>${H(b.title)}</h3>${b.intro ? `<p class="gr-foot" style="margin:-.3rem 0 .7rem">${rich(b.intro)}</p>` : ''}<input class="gr-refq" data-list="${id}" placeholder="${H(U('Suchen …'))}" autocomplete="off">
      <div class="gr-tblw gr-refw"><table class="gr-tbl gr-grid" id="${id}"><thead><tr>${b.head.map(h => `<th>${H(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r =>
      `<tr data-s="${H(r.map(plain).join(' ').toLowerCase())}">${r.map((c, i) => `<td${i === 0 ? ' class="gr-ref0"' : ''}>${i === 0 ? `<span class="gw">${H(plain(c))}</span>` : fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="gr-foot gr-refn" style="margin-top:.5rem">${U('%1 Einträge', b.rows.length)}</p></div>`; }
  if (b.type === 'html') return `<div class="gr-cream">${b.title ? `<h3>${H(b.title)}</h3>` : ''}${typeof b.html === 'function' ? b.html(cur?.vocab ? K : PAGE) : b.html}${b.foot ? `<p class="gr-foot">${rich(b.foot)}</p>` : ''}</div>`;
  if (b.type === 'dialog') return `<div class="gr-cream"><h3>${H(b.title)}</h3><div class="vk-dlg">${b.lines.map((l, k) => `<div class="vk-ln ${k % 2 ? 'r' : ''}"><span class="vk-who">${H(l[0])}</span><span class="vk-bub">${fmt(l[1])}</span>${sayBtn(l[1])}</div>`).join('')}</div>${b.foot ? `<p class="gr-foot">${rich(b.foot)}</p>` : ''}</div>`;
  if (b.type === 'note') return `<div class="gr-note">${icn('triangle-alert')}<p><b class="t">${H(b.title)}</b>${fmt(b.text)}</p></div>`;
  return '';
}
function tableHTML(b, k) {
  const rows = b.sets[k], cls = ['n', 'a', 'd'], lab = ['Nominativ', 'Akkusativ', 'Dativ'];
  const cell = (t, r, col) => {
    const [art, ...rest] = t.split(' '), nom = rows[0][col].split(' ')[0], chg = r > 0 && art !== nom && art !== '–';
    const noun = rest.join(' ').replace(/\+n$/, '<b class="plusn">n</b>');
    return `<td><span class="art${chg ? ' chg' : ''}">${H(art)}</span> ${noun}</td>`;
  };
  return `<table class="gr-tbl"><thead><tr><th></th>${b.head.map(h => `<th>${H(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) =>
    `<tr class="${cls[i]}"><th><span class="lf">${lab[i]}</span><span class="ls">${lab[i].slice(0, 3)}.</span></th>${r.map((t, j) => cell(t, i, j)).join('')}</tr>`).join('')}</tbody></table>`;
}
const PERS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
function conjForm(inf, f) {
  if (/\{e:/.test(f)) return f.replace(/\{e:([^}]*)\}/g, (m, x) => `<span class="end">${H(x)}</span>`).replace(/^([^<]*)/, m => H(m));
  const stem = inf.replace(/(e?n)$/, ''); let i = 0; while (i < f.length && i < stem.length && f[i] === stem[i]) i++;
  if (i === 0) return `<span class="end">${H(f)}</span>`;
  return H(f.slice(0, i)) + (i < f.length ? `<span class="end">${H(f.slice(i))}</span>` : '');
}
function conj(el) {
  const b = JSON.parse(el.dataset.conj), out = el.querySelector('.gr-conjt'), note = el.querySelector('.gr-cnote');
  const draw = k => { const v = b.verbs[k], forms = Array.isArray(v) ? v : v.f;
    out.innerHTML = forms.map((f, i) => `<div style="animation-delay:${i * 35}ms"><b>${PERS[i]}</b><span>${conjForm(k, f)}</span><button class="gr-say" data-say="${H(PERS[i].split('/')[0] + ' ' + f.replace(/\{e:([^}]*)\}/g, '$1'))}">${icn('volume-2')}</button></div>`).join('');
    note.innerHTML = Array.isArray(v) ? '' : rich(v.n || ''); icons(); };
  el.querySelectorAll('[data-verb]').forEach(c => c.onclick = () => { el.querySelectorAll('[data-verb]').forEach(x => x.classList.toggle('on', x === c)); draw(c.dataset.verb); });
  draw(Object.keys(b.verbs)[0]);
}
function machine(el) {
  const b = JSON.parse(el.dataset.mach), st = { d: false, a: false }, sent = el.querySelector('.gr-msent'), rule = el.querySelector('.gr-mrule span');
  const draw = first => {
    const pD = st.d, pA = st.a, aFirst = pA && (!pD || pA);   // pronoun object before a noun; two pronouns: accusative first
    const order = (pA && !pD) || (pA && pD) ? ['a', 'd'] : ['d', 'a'];
    const key = (pD ? 'p' : 'n') + (pA ? 'p' : 'n');
    const before = {}; if (!first) sent.querySelectorAll('.w').forEach(w => before[w.dataset.k] = w.getBoundingClientRect().left);
    const word = k => `<span class="w ${k === 'd' || k === 'a' ? k : ''}" data-k="${k}">${H(k === 'd' ? b.d[+pD] : k === 'a' ? b.a[+pA] : k === 's' ? b.start : b.end)}</span>`;
    sent.innerHTML = word('s') + order.map(word).join('') + `<span class="w" data-k="e" style="padding-left:0;margin-left:-.5rem">${H(b.end)}</span>${sayBtn(b.start + ' ' + order.map(k => k === 'd' ? b.d[+pD] : b.a[+pA]).join(' ') + b.end)}`;
    rule.textContent = b.rules[key === 'nn' ? 'nn' : key === 'pn' ? 'pn' : key === 'np' ? 'np' : 'pp'];
    if (!first) sent.querySelectorAll('.w').forEach(w => { const x = before[w.dataset.k]; if (x == null) return; const dx = x - w.getBoundingClientRect().left;
      if (dx) { w.style.transition = 'none'; w.style.transform = `translateX(${dx}px)`; requestAnimationFrame(() => requestAnimationFrame(() => { w.style.transition = ''; w.style.transform = ''; })); } });
    icons(); void aFirst;
  };
  el.querySelectorAll('[data-sw]').forEach(t => t.onclick = () => { const k = t.dataset.sw; st[k] = !st[k]; t.classList.toggle('on', st[k]); draw(false); });
  draw(true);
}

/* ---------- exercises ---------- */
const LET = 'abcdefghijklmnop';
function matchOpts(x) { x._opts = shuffle(x.items.map(it => it.r)); return `<div class="gr-mopts">${x._opts.map((r, k) => `<span><b>${LET[k]})</b> ${H(r)}</span>`).join('')}</div>`; }
const itemBody = (x,it,i) => `${it.scene ? `<figure class="gr-scene">${still(it.scene)}</figure>` : ''}${itemHTML(x,it,i)}<div class="gr-sol" hidden></div>`;
const itemsHTML = x => (x.type === 'match' ? matchOpts(x) : '') + x.items.map((it, i) => `<div class="gr-it" data-i="${i}"><span class="gr-in">${i + 1}</span><div class="gr-ib">${itemBody(x,it,i)}</div></div>`).join('');
// `see: [n, …]` on an exercise group: lessons to look at first (e.g. a form this exercise uses before its own chapter)
function seeHTML(x) {
  const ls = (Array.isArray(x.see) ? x.see : []).map(n => ({ n, i: chInfo(n) })).filter(o => o.i);
  return ls.length ? `<p class="gr-see">${U('Zuerst ansehen:')} ${ls.map(o => `<a href="${hashOf(o.n)}">${icn('book-open')}${U('Kapitel')} ${gNo(o.n)} · ${H(o.i.c[1])}</a>`).join(' ')}</p>` : '';
}
function exHTML(x, n, t = x) {
  const legend = x.type === 'cases' ? `<div class="gr-legend"><span class="n">1× Nominativ</span><span class="d">2× Dativ</span><span class="a">3× Akkusativ</span></div>` : '';
  const lay = [x.grid ? 'grid' : '', x.cols ? 'cols' : '', x.flow ? 'flow' : ''].filter(Boolean).join(' ');
  const bank = x.bank ? `<div class="gr-bank">${x.bank.map((w, k) => `<span class="${k === 0 && x.bankDone ? 'done' : ''}">${H(w)}</span>`).join('')}</div>` : '';
  const label = cur && cur.vocab ? exLabel(cur, x) : U('Übung') + ' ' + n;
  let body = `<div class="gr-items ${lay}">${itemsHTML(x)}</div>`;
  if (x.frame) body = `<div class="gr-frame ${x.frame}">${x.frame === 'form' ? `<div class="gr-fh">${icn('clipboard-list')}<span>${H(x.subject || 'Formular')}</span></div>` : ''}${x.frame === 'mail' ? `<div class="gr-fh">${icn('mail')}<span>${H(x.subject || 'Neue Nachricht')}</span></div>` : ''}${body}</div>`;
  return `<div class="gr-ue${cur && cur.vocab ? ' vk-ue' : ''}" id="ue-${x.id}" data-ex="${x.id}" data-type="${x.type}"><div class="gr-ueh"><span class="gr-uen">${label}</span><h3>${H(t.title)}</h3><span id="ueb-${x.id}">${badgeHTML(x)}</span></div>
    <p class="gr-uei">${rich(H(t.instr))}</p>${seeHTML(x)}${legend}${bank}${t.before ? block(t.before) : ''}${body}
    <div class="gr-uef"><button class="btn primary gr-btn" data-act="check">${icn('check')} ${U('Prüfen')}</button>
    ${x.type === 'free' ? '' : `<button class="btn gr-btn" data-act="show" disabled title="${H(U('Erst nach dem ersten Prüfen'))}">${icn('eye')} ${U('Lösung zeigen')}</button>`}
    <button class="btn gr-btn" data-act="reset">${icn('rotate-ccw')} ${U('Neu')}</button><span class="gr-res"></span></div></div>
    ${x.moreTip ? `<div class="vk-more"><span>${en() ? 'More practice' : 'Mehr üben?'}</span><p>${H(x.moreTip).replace(/\{e:([^}]*)\}/g, '<b>$1</b>')}</p></div>` : ''}`;
}
function badgeHTML(x) {
  if (x.graded === false) return `<span class="gr-ueb free">${U('ohne Note')}</span>`;
  const b = cur && best(cur.n, x.id); if (!b) return '';
  const p = pct(b.score, b.total);
  return b.score / b.total >= PASS ? `<span class="gr-ueb pass">${icn('circle-check')} ${U('bestanden · %1 %', p)}</span>` : `<span class="gr-ueb fail">${U('bestes Ergebnis %1 %', p)}</span>`;
}
function itemHTML(x, it, i) {
  if (x.type === 'select') return `<fieldset class="gr-select"><legend>${H(it.q)}</legend>${it.options.map((option,k)=>`<label><input type="checkbox" value="${k}" aria-label="${H(option)}"><span>${H(option)}</span></label>`).join('')}</fieldset>`;
  if (x.type === 'cases') return it.replace(/\{([nda]):([^}]*)\}|([^{]+)/g, (m, k, t, p) => p != null ? H(p) : `<button class="gr-tag" data-k="${k}" data-st="" data-lb="">${H(t)}</button>`);
  if ((x.type === 'choice' || x.type === 'fill') && typeof it === 'string' && /^\{p:/.test(it)) { const m = /^\{p:([^|}]+)[^}]*\}\s*/.exec(it);
    return `<span class="vk-qpic">${practiceImage(cur, m[1])}</span><span class="vk-qt">${itemHTML(x, it.slice(m[0].length), i)}</span>`; }
  if (x.type === 'choice') return it.replace(/\(\(([^)]*)\)\)|([^(]+|\()/g, (m, opts, p) => {
    if (p != null) return H(p); const o = opts.split('|');
    return `<span class="gr-gap" data-ok="${H(o[0])}">${shuffle(o).map(v => `<button>${H(v)}</button>`).join('')}</span>`; });
  if (x.type === 'order') { let t = shuffle(it.tiles); for (let k = 0; k < 5 && t.join(' ') === it.tiles.join(' '); k++) t = shuffle(it.tiles);
    return `<div class="gr-line"></div><div class="gr-pool">${t.map(v => `<button class="gr-tile">${H(v)}</button>`).join('')}</div><span class="gr-end" hidden>${H(it.end)}</span>`; }
  if (x.type === 'type') return `<div class="gr-q">${H(it.q).replace(/\[([^\]]*)\]/g, '<mark>$1</mark>')}</div>
    <div class="gr-tl"><span>${H(it.pre)}</span>${it.long ? `<textarea rows="${it.rows || 6}" autocomplete="off" spellcheck="false" aria-label="${H(U('Antwort %1', i + 1))}">${H(it.start || '')}</textarea>` : `<input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${H(U('Antwort %1', i + 1))}" value="${H(it.start || '')}">`}<span>${H(it.end)}</span></div>`;
  if (x.type === 'fill') { let gap = 0; return it.replace(/^\(([^)]*)\)\s*/, (m, h) => `<span class="gr-hint">${H(h)}</span>`).replace(/\[\[([^\]]*)\]\]|([^[]+|\[)/g, (m, a, p) => {
    if (p != null) return p.startsWith('<span class="gr-hint">') ? p : H(p).replace(/\n/g, '<br>');
    let hint = ''; if (a[0] === '^') { a = a.slice(1); hint = a[0]; }
    const ok = a.split('|');
    return `<input class="gr-fill" aria-label="Antwort ${i + 1}, Lücke ${++gap}" data-ok="${H(JSON.stringify(ok))}"${hint ? ` data-h="${H(hint)}" placeholder="${H(hint)} …"` : ''} style="--n:${Math.max(...ok.map(o => o.length))}" autocomplete="off" autocapitalize="off" spellcheck="false">${x.flow ? `<sup class="gr-gn">(${i + 1})</sup>` : ''}`; }); }
  if (x.type === 'match') return `<span class="gr-ml">${H(it.l)}</span><select class="gr-msel" aria-label="${H(it.l)}"><option value="">–</option>${(x._opts || []).map((r, k) => `<option value="${LET[k]}">${LET[k]})</option>`).join('')}</select>`;
  if (x.type === 'free') return `<div class="gr-q">${H(it.q)}</div><div class="gr-free"><textarea rows="2" placeholder="${H(it.ph)}" spellcheck="false"></textarea></div><div class="gr-fb"></div>`;
  return '';
}
// Opt-in only. A course grade is never modified by this extra activity.
const visualEnabled=()=>new URLSearchParams(location.search).get('livVisuals')==='1';
let chapterVisual,reviewCache,visualOwner;
async function visualReviews(user) {
  if(!user)return;
  try{
    const {reviewStore}=await import('./mit-liv/liv-visual.mjs?v=2');
    if(acct()?.id!==user)return;
    if(visualOwner!==user){reviewCache?.clear();visualOwner=user;reviewCache=reviewStore(localStorage,user)}
    return reviewCache;
  }catch{}
}
function clearVisuals(){
  chapterVisual?.dispose();chapterVisual=null;
  reviewCache?.clear();reviewCache=null;visualOwner=null;
}
window.addEventListener('acct:out',clearVisuals);
window.addEventListener('acct:in',clearVisuals);
async function mountVisual(c,section) {
  chapterVisual?.dispose();chapterVisual=null;
  if(!section || !visualEnabled() || !livIds.includes(c.n))return;
  try{
    const {chapterPractice}=await import('./mit-liv/liv-visual.mjs?v=2');
    const factory=await chapterPractice(fileNo(c.n),{lang:en()?0:1,reviews:await visualReviews(acct()?.id)});
    if(!factory||!section.isConnected||cur!==c)return;
    chapterVisual=factory();
    const slot=document.createElement('div');
    section.querySelector('.gr-play')?.after(slot);
    chapterVisual.offer(slot);
    section.livVisual=chapterVisual;
  }catch{ /* normal hints and grading remain available */ }
}
function observeVisual(x,ue,res){
  const v=ue.closest?.('#grs-u')?.livVisual;
  if(!v || !['fill','choice'].includes(x.type))return;
  for(const [i,item] of x.items.entries()){
    if(typeof item!=='string')continue;
    const matches=[...item.matchAll(/\(\(([^)]*)\)\)|\[\[([^\]]*)\]\]/g)];
    if(matches.length!==1)continue;
    const m=matches[0], right=m[1]?.split('|')[0]??m[2];
    if(!right||right.includes('|')||right.startsWith('^')||(m[2]&&/^\s*\(/.test(item)))continue;
    const r=res?.[i];
    v.observe(item.replace(m[0],'_'),right,r?.given,!r || r.empty || r.ok);
  }
  if(v.suggested && res)v.offer(ue);
}
const exState = {};       // exercise id -> {shown:bool}
function wire(c) {
  const root = V().querySelector('.gr-ch');
  const round=root.querySelector('[data-round-select]');if(round){const update=()=>{const index=Number(round.value);root.querySelectorAll('.gr-ue').forEach((el,i)=>el.hidden=i!==index);root.querySelector('[data-round-status]').textContent=U('Runde %1 von %2',index+1,c.exercises.length);root.querySelector('[data-round-step="-1"]').disabled=index===0;root.querySelector('[data-round-step="1"]').disabled=index===c.exercises.length-1;};round.onchange=update;root.querySelectorAll('[data-round-step]').forEach(button=>button.onclick=()=>{round.value=String(Math.max(0,Math.min(c.exercises.length-1,Number(round.value)+Number(button.dataset.roundStep))));update()});update();}
  root.querySelectorAll('.gr-mach').forEach(machine);
  root.querySelectorAll('.gr-conj').forEach(conj);
  root.querySelectorAll('.gr-refq').forEach(q => q.oninput = () => { const t = q.value.trim().toLowerCase(), tb = $(q.dataset.list); let n = 0;
    tb.querySelectorAll('tbody tr').forEach(tr => { const show = !t || tr.dataset.s.includes(t); tr.hidden = !show; if (show) n++; }); q.closest('.gr-ref').querySelector('.gr-refn').textContent = U('%1 Einträge', n); });
  root.querySelectorAll('.gr-tsw').forEach(sw => sw.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
    sw.querySelectorAll('[data-set]').forEach(x => x.classList.toggle('on', x === b));
    const blk = (curView || c).understand.find(x => x.type === 'table'); const h = tableHTML(blk, b.dataset.set); $(sw.dataset.tbl).innerHTML = HL() ? HL().marks(h, uiLang) : h; }));
  c.exercises.forEach(x => exState[x.id] = { shown: false, checked: false });
}
function onClick(ev) {
  const ul = ev.target.closest && ev.target.closest('[data-unlock]'); if (ul && window.KONTO) { ev.preventDefault(); KONTO.lockSheet(ul.dataset.unlock); return; }
  const t = ev.target;
  if (!t.closest) return;
  if (!t.closest('#grpop') && !t.closest('.gw')) closePop();
  const tb = t.closest('[data-toc]'); if (tb) { tocAll(tb.dataset.toc === 'open'); return; }
  const ex = t.closest('[data-exp]'); if (ex) { const r = ex.closest('.gr-row'), st = tocState(), open = !r.classList.contains('open'); st['c:' + r.dataset.n] = open ? 1 : 0; tocSave(st); rowOpen(r, open); icons(); return; }
  const wb = t.closest('[data-watch]'); if (wb) { openWatch(+wb.dataset.watch); return; }
  const wk = t.closest('[data-werkstatt]'); if (wk) { openWerkstatt(+wk.dataset.werkstatt, wk.dataset.werk); return; }
  const we = t.closest('[data-welt]'); if (we) { openWelt(+we.dataset.welt); return; }
  const sa = t.closest('[data-secall]'); if (sa) { secToggleAll(sa); return; }
  const sh2 = t.closest('.gr-ch .gr-sec>h2'); if (sh2) { sh2.parentNode.classList.toggle('closed'); return; }
  const link = t.closest('[data-vjump]');
  if (link && cur?.vocab && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && !ev.altKey && !ev.button) {
    ev.preventDefault();
    const id = link.dataset.vjump;
    history.replaceState(history.state, '', link.href);
    jump(id);
    $(id)?.focus({preventScroll:true});
    notePlace(cur.n, id);
    return;
  }
  const ch = t.closest('.gr-ch'); if (!ch || !cur) return;
  if (cur.vocab && vocabClick(t)) return;
  const sb = t.closest('[data-say]'); if (sb) { talk(sb.dataset.say); if (sb.dataset.cap != null) { const box = sb.closest('.gr-cream'), cp = box && box.querySelector('.vk-cap'); if (cp) cp.innerHTML = fmt(sb.dataset.cap); box.querySelectorAll('[data-cap]').forEach(g => g.classList.toggle('on', g === sb)); } return; }
  const vc = t.closest('[data-vw]'); if (vc && cur && cur.vocab) { vocabSheet(cur, vc.dataset.vw); return; }
  const j = t.closest('[data-jump]'); if (j) { ev.preventDefault(); const el = document.querySelector(j.getAttribute('href')); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
  const gw = t.closest('.gw'); if (gw && !t.closest('button')) { pop(gw); return; }
  const ue = t.closest('.gr-ue'); if (!ue) { spk(t); return; }
  const x = cur.exercises.find(e => e.id === ue.dataset.ex), S = exState[x.id];
  const act = t.closest('[data-act]');
  if (act) { if (act.disabled) return; if (act.dataset.act === 'check') check(x, ue); else if (act.dataset.act === 'show') show(x, ue); else reset(x, ue);
    if (ue.classList.contains('up-body')) ue.dispatchEvent(new CustomEvent('practice-action', {detail: act.dataset.act}));
    return;
  }
  if (S.shown) return;                  // answers on screen: nothing to change until "Neu"
  if (t.matches('.gr-select input')) { clearMark(t); return; }
  const tag = t.closest('.gr-tag');
  if (tag) { const seq = ['', 'n', 'd', 'a'], nx = seq[(seq.indexOf(tag.dataset.st) + 1) % 4]; tag.dataset.st = nx; tag.dataset.lb = nx ? CASE[nx] : ''; clearMark(tag); return; }
  const gb = t.closest('.gr-gap button');
  if (gb) { gb.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b === gb && !gb.classList.contains('sel'))); clearMark(gb); return; }
  const tile = t.closest('.gr-tile');
  if (tile) { const it = tile.closest('.gr-ib'), line = it.querySelector('.gr-line'), pool = it.querySelector('.gr-pool');
    (tile.parentNode === line ? pool : line).appendChild(tile); it.querySelector('.gr-end').hidden = !!pool.children.length; clearMark(tile); return; }
}
function clearMark(el) { const it = el.closest('.gr-it'); it.classList.remove('ok', 'no'); const s = it.querySelector('.gr-sol'); s.hidden = true; }
function spk(t) {
  const b = t.closest('[data-spk]'); if (!b) return;
  const card = b.closest('.gr-sc'), out = card.querySelector('.gr-scs'), i = +card.dataset.i, it = cur.speak.items[i];
  const s = b.dataset.spk === 'pron' ? (it.pron || it.alt) : it.say;
  out.classList.remove('hid'); out.innerHTML = fmt(s); talk(plain(s));
}
function answers(x, ue) {
  return [...ue.querySelectorAll('.gr-it')].map((el, i) => itemAnswer(x, el, i, true));
}
// A single-question preview uses exactly the round's rules without marking
// other items, recording an attempt, or unlocking the whole answer sheet.
function itemAnswer(x, el, i, mark = false) {
  const it = x.items[i];
  if (x.type === 'select') { const selected=[...el.querySelectorAll('input:checked')].map(input=>it.options[+input.value]); return {ok:selected.length===it.ok.length&&it.ok.every(value=>selected.includes(value)),given:selected.join(' | '),empty:!selected.length}; }
  if (x.type === 'cases') { const tags = [...el.querySelectorAll('.gr-tag')]; return { ok: tags.every(g => g.dataset.st === g.dataset.k), given: tags.map(g => g.dataset.st || '-').join(''), empty: tags.every(g => !g.dataset.st) }; }
  if (x.type === 'choice') { const gaps = [...el.querySelectorAll('.gr-gap')], val = gaps.map(g => (g.querySelector('.sel') || {}).textContent || '');
    return { ok: gaps.every((g, k) => val[k] === g.dataset.ok), points: gaps.filter((g,k)=>val[k]===g.dataset.ok).length, total: gaps.length, given: val.join('|'), empty: val.every(v => !v) }; }
  if (x.type === 'order') { const v = [...el.querySelectorAll('.gr-line .gr-tile')].map(b => b.textContent).join(' ');
    return { ok: it.ok.includes(v) && !el.querySelector('.gr-pool').children.length, given: v, empty: !v }; }
  if (x.type === 'fill') { const ins = [...el.querySelectorAll('.gr-fill')], res = ins.map(i => { const ok = JSON.parse(i.dataset.ok), h = i.dataset.h, low = o => o.toLowerCase(); let v = i.value.trim();
      if (h && v && !ok.some(o => low(o) === low(v)) && ok.some(o => low(o) === low(h + v))) v = h + v;
      return { v, ok: ok.includes(v), ci: !x.strictCase && !ok.includes(v) && ok.some(o => o.toLowerCase() === v.toLowerCase()) }; });
    if (mark) ins.forEach((inp, k) => { inp.classList.remove('right', 'wrong'); inp.classList.add(res[k].ok || res[k].ci ? 'right' : 'wrong'); });
    return { ok: res.every(r => r.ok || r.ci), points: res.filter(r=>r.ok||r.ci).length, total: res.length, ci: res.some(r => r.ci), given: res.map(r => r.v).join('|'), empty: res.every(r => !r.v) }; }
  if (x.type === 'match') { const v = el.querySelector('select').value, ok = v && x._opts[LET.indexOf(v)] === it.r; return { ok: !!ok, given: v ? x._opts[LET.indexOf(v)] : '', empty: !v }; }
  if (x.type === 'type') { const raw = el.querySelector('input,textarea').value, v = sentenceNorm(raw, x.commas, x.apostrophe), ok = it.ok.some(a => sentenceNorm(a, x.commas, x.apostrophe) === v), ci = !x.strictCase && !ok && it.ok.some(a => sentenceNorm(a, x.commas, x.apostrophe).toLowerCase() === v.toLowerCase());
    return { ok: ok || ci, ci, given: raw.trim(), empty: !v }; }
  return { ok: false, given: '', empty: true };
}
function inspectItem(x, row, i) {
  const result = itemAnswer(x, row, i);
  observeVisual({...x,items:[x.items[i]]},row);
  return { ...result, solution: () => solText(x, x.items[i]) };
}
function solText(x, it) {
  if (x.type === 'select') return U('Richtig: ') + it.ok.join(' · ');
  if (x.type === 'cases') return U('Richtig: ') + [...it.matchAll(/\{([nda]):([^}]*)\}/g)].map(m => `${m[2]} = ${CASE[m[1]]}`).join(' · ');
  if (x.type === 'choice') return U('Richtig: ') + plain(it);
  if (x.type === 'match') return U('Richtig: ') + LET[x._opts.indexOf(it.r)] + ') ' + it.r;
  if (x.type === 'order') return U('Richtig: ') + it.ok[0] + it.end;
  if (x.type === 'fill') return U('Richtig: ') + plain(it.replace(/^\([^)]*\)\s*/, ''));
  if (x.type === 'type') return U('Richtig: ') + it.pre + ' ' + it.ok[0] + it.end;
  return '';
}
function check(x, ue) {
  if (x.type === 'free') { freeCheck(x, ue); return; }
  const S = exState[x.id], res = answers(x, ue);
  if (res.every(r => r.empty)) { if (typeof toast === 'function') toast(U('Bearbeite zuerst die Aufgaben.')); return; }
  const score = res.reduce((sum,r)=>sum+(x.perGap&&Number.isFinite(r.points)?r.points:Number(r.ok)),0), total = res.reduce((sum,r)=>sum+(x.perGap&&r.total?r.total:1),0), passed = score / total >= PASS;
  ue.querySelectorAll('.gr-it').forEach((el, i) => { const r = res[i]; el.classList.remove('ok', 'no'); void el.offsetWidth; el.classList.add(r.ok ? 'ok' : 'no');
    const s = el.querySelector('.gr-sol'); s.hidden = !(r.ok && r.ci); if (r.ok && r.ci) { s.className = 'gr-sol'; s.textContent = U('Richtig – aber achte auf Groß- und Kleinschreibung: ') + solText(x, x.items[i]).slice(U('Richtig: ').length); } });
  const out = ue.querySelector('.gr-res');
  if (S.shown) { out.className = 'gr-res'; out.textContent = U('%1 von %2 richtig – zählt nicht, weil die Lösung angezeigt wurde.', score, total); return; }
  record({ ch: cur.n, ex: x.id, score, total, passed, at: Date.now(), ans: res.map(r => r.given) });
  observeVisual(x,ue,res);
  S.checked = true; ue.querySelector('[data-act="show"]').disabled = false;
  out.className = 'gr-res ' + (passed ? 'pass' : 'fail');
  out.textContent = passed ? U('%1 von %2 richtig (%3 %) – bestanden!', score, total, pct(score, total)) : U('%1 von %2 richtig (%3 %) – noch nicht bestanden (ab %4 %)', score, total, pct(score, total), Math.round(PASS * 100));
  if (passed) burst(ue.querySelector('[data-act="check"]'), score === total);
  refreshBadges();
}
function show(x, ue) {
  observeVisual(x,ue);
  const S = exState[x.id]; S.shown = true;
  ue.querySelectorAll('.gr-it').forEach((el, i) => {
    const it = x.items[i], s = el.querySelector('.gr-sol'), wasOk = el.classList.contains('ok');
    if (x.type === 'select') el.querySelectorAll('input').forEach(input=>{input.checked=it.ok.includes(it.options[+input.value]);input.disabled=true;});
    if (x.type === 'cases') el.querySelectorAll('.gr-tag').forEach(g => { g.dataset.st = g.dataset.k; g.dataset.lb = CASE[g.dataset.k]; });
    if (x.type === 'choice') el.querySelectorAll('.gr-gap').forEach(g => g.querySelectorAll('button').forEach(b => {
      const right = b.textContent === g.dataset.ok; b.classList.toggle('right', right); b.classList.toggle('wrong', b.classList.contains('sel') && !right); b.classList.remove('sel'); }));
    if (x.type === 'match') { const sl = el.querySelector('select'); sl.value = LET[x._opts.indexOf(it.r)]; sl.disabled = true; }
    if (x.type === 'fill') el.querySelectorAll('.gr-fill').forEach(i => { const ok = JSON.parse(i.dataset.ok); if (!ok.some(o => o.toLowerCase() === i.value.trim().toLowerCase())) { i.value = ok[0]; i.classList.remove('wrong'); i.classList.add('right'); } i.readOnly = true; });
    if (!wasOk) { s.hidden = false; s.className = 'gr-sol'; s.textContent = solText(x, it); }
  });
  const out = ue.querySelector('.gr-res'); out.className = 'gr-res'; out.textContent = U('Lösung angezeigt. Mit „Neu“ kannst du es noch einmal versuchen.');
}
function reset(x, ue) {
  exState[x.id] = { shown: false, checked: false };
  if (x.gen) x.items = x.gen();
  if (x.gen || x.type === 'match') { const box = ue.querySelector('.gr-items'); box.innerHTML = itemsHTML(x); }
  if (x.type !== 'match') ue.querySelectorAll('.gr-it').forEach((el, i) => { el.classList.remove('ok', 'no'); el.querySelector('.gr-ib').innerHTML = itemBody(x, x.items[i], i); });
  const sh = ue.querySelector('[data-act="show"]'); if (sh) sh.disabled = true;
  ue.querySelector('.gr-res').textContent = '';
}
function refreshBadges() {
  if (!cur) return;
  if(cur.vocabularyVersion===2){window.C1_VOCAB?.refresh?.();return;}
  cur.exercises.forEach(x => { const b = $('ueb-' + x.id); if (b) b.innerHTML = badgeHTML(x); });
  const p = $('grprog'); if (p) p.innerHTML = progHTML(chapterProgress(cur));
  icons();
}
function burst(el, big) {
  const r = el.getBoundingClientRect(), n = big ? 14 : 7, chars = ['✦', '★', '•', '✿'];
  for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.className = 'gr-burst'; s.textContent = chars[i % 4];
    s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top) + 'px'; s.style.color = ['var(--nom)', 'var(--dat)', 'var(--akk)'][i % 3];
    s.style.setProperty('--x', (Math.random() * 160 - 80) + 'px'); s.style.setProperty('--y', (-40 - Math.random() * 90) + 'px'); s.style.setProperty('--r', (Math.random() * 360) + 'deg');
    document.body.appendChild(s); setTimeout(() => s.remove(), 1000); }
}

/* free writing: LanguageTool (free grammar checker) finds wrong forms; simple rules look for this chapter's typical mistakes.
   Not graded, because no automatic check can be sure about a free sentence. */
async function freeCheck(x, ue) {
  if(!confirm(en()?'Send the sentences in this exercise to LanguageTool for a grammar check? Avoid personal information.':'Die Sätze dieser Übung zur Grammatikprüfung an LanguageTool senden? Bitte keine persönlichen Angaben verwenden.'))return;
  const out = ue.querySelector('.gr-res'), btn = ue.querySelector('[data-act="check"]');
  const items = [...ue.querySelectorAll('.gr-it')], texts = items.map(el => el.querySelector('textarea').value.trim());
  if (texts.every(t => !t)) { if (typeof toast === 'function') toast(U('Schreib zuerst einen Satz.')); return; }
  btn.disabled = true; out.className = 'gr-res'; out.textContent = U('Wird geprüft …');
  let good = 0, done = 0;
  await Promise.all(items.map(async (el, i) => {
    const t = texts[i], fb = el.querySelector('.gr-fb'); el.classList.remove('ok', 'no');
    if (!t) { fb.innerHTML = ''; return; }
    done++;
    const notes = [], low = t.toLowerCase();
    if (!/[.!?]$/.test(t)) notes.push(['h', U('Am Satzende fehlt ein Punkt.')]);
    if (x.verbs && !x.verbs.some(v => new RegExp('\\b(?:\\w+)?' + v, 'i').test(low))) notes.push(['h', x.needMsg || U('Benutze ein passendes Verb aus diesem Kapitel.')]);
    for (const fn of x.checks || []) { const r = fn(t); if (r) notes.push(r); }
    if (!x.noLT) try {
      const r = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ text: t, language: 'de-DE' }) });
      const j = await r.json();
      for (const m of j.matches || []) { const bad = t.substr(m.offset, m.length), rep = (m.replacements || []).slice(0, 2).map(r => '„' + r.value + '“').join(' oder ');
        notes.push([m.rule && /TYPOS|CASING/.test(m.rule.category && m.rule.category.id || '') ? 'h' : 'e', `„${bad}“: ${m.shortMessage || m.message}${rep ? ' Besser: ' + rep + '.' : ''}`]); }
    } catch (e) { notes.push(['h', U('Die automatische Rechtschreibprüfung ist gerade nicht erreichbar.')]); }
    const errs = notes.filter(n => n[0] === 'e').length;
    if (!notes.length) { good++; el.classList.add('ok'); fb.innerHTML = `<span class="k">${U('Keine Fehler gefunden. Gut gemacht! (Die Prüfung findet nicht jeden Fehler.)')}</span>`; }
    else { if (errs) el.classList.add('no'); else good++; fb.innerHTML = notes.map(n => `<span class="${n[0]}">${H(n[1])}</span>`).join(''); }
  }));
  btn.disabled = false; out.textContent = U('%1 von %2 Sätzen ohne erkannte Fehler.', good, done);
}

function speakHTML(s, t = s) {
  return `<p class="sub" style="margin:-.3rem 0 1rem">${H(t.intro)}</p><div class="gr-spk">${s.items.map((it, i) => `<div class="gr-sc" data-i="${i}">
    <div class="gr-scp">${(it.cue || [['n', 'user-round', it.who], ['arr'], ['d', 'hand-heart', it.whom], ['a', it.icon, it.what]]).map(c => c[0] === 'arr' ? `<span class="arr">${icn('arrow-right')}</span>` : `<span class="${c[0]}">${c[1] ? icn(c[1]) : ''}${H(c[2])}</span>`).join('')}</div>
    <div class="gr-scs hid">${U('Erst laut sagen – dann aufdecken.')}</div>
    <div class="row"><button class="btn sm" data-spk="say">${icn('eye')} ${U('Lösung')}</button>${it.pron || it.alt ? `<button class="btn sm" data-spk="pron">${icn(it.altIcon || 'replace')} ${H(it.altLabel || s.altLabel || U('Mit Pronomen'))}</button>` : ''}</div></div>`).join('')}</div>`;
}

/* ---------- entry point ---------- */
function view(arg, m) {
  if(V().querySelector('.c1-guide')){
    // another step of the lesson that is open: the film and Liv stay, only the step changes
    const [same,step]=String(arg||'').split('/');
    if(m!=='v' && lessonFilm?.go && lessonFilm.key===guideKey(Number(same)) && allowed(Number(same)) && lessonFilm.go(step))return;
    lessonFilm?.dispose();lessonFilm=null;
  }
  closeLiv();
  css(); closePop(); m = m === 'v' ? 'v' : 'g'; mode = m;
  const [a0, anchor] = String(arg || '').split('/');
  if (!a0) { cur = null; overview(m); if (m === 'g') warmPlayer();
    featIcon(m);
    pull().then(() => { if (location.hash === '#/' + m || location.hash === '#/' + m + '/') list(); });
    pullPlace().then(() => refreshPlaceCard(m)); return; }
  if (a0 === 'fortschritt') { cur = null; progressView(m); return; }
  const n = parseInt(a0, 10);
  if (isV(n) !== (m === 'v')) { location.replace(hashOf(n) + (anchor ? '/' + anchor : '')); return; }
  chapter(n, anchor);
}
function leave() { lessonFilm?.dispose(); lessonFilm=null; closeLiv(); window.C1_VOCAB?.leave();closePop(); cur = null; }
document.addEventListener('click', onClick);
document.addEventListener('toggle', e => { const d = e.target; if (d && d.classList && d.classList.contains('gr-acc')) { const st = tocState(); st[d.dataset.k] = d.open ? 1 : 0; tocSave(st); } }, true);
document.addEventListener('input', e => { const t = e.target; if (!t.closest || !t.closest('.gr-ue')) return; const S = cur && exState[t.closest('.gr-ue').dataset.ex]; if (S && S.shown) return; if (t.classList.contains('gr-fill')) t.classList.remove('right', 'wrong'); const it = t.closest('.gr-it'); if (it) clearMark(t); });
window.addEventListener('scroll', () => { if ($('grpop')) closePop(); activeVocabSection(); }, { passive: true });
window.addEventListener('resize', closePop);

const base = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || 'grammatik/';
/* ---------- questions for the Spiele (solo and live quiz) ---------- */
function toQuestions(x, it) {
  const sub = x.title;
  if (x.type === 'choice') {
    let k = 0, right = null, opts = null;
    it = it.replace(/^\{p:[^|}]*\|([^}]*)\}\s*/, '»$1« = ');
    const p = it.replace(/\(\(([^)]*)\)\)/g, (m, o) => { const os = o.split('|'); if (k++ === 0) { right = os[0]; opts = os; return '_____'; } return os[0]; });
    const o = shuffle(opts); return { t: 'mc', p: plain(p), o, c: o.indexOf(right), sub };
  }
  if (x.type === 'fill') {
    it = it.replace(/^\{p:[^|}]*\|([^}]*)\}\s*/, '»$1« – ').replace(/\[\[\^/g, '[[');
    const hint = (/^\(([^)]*)\)/.exec(it) || [])[1]; let k = 0, ans = null;
    const p = it.replace(/^\([^)]*\)\s*/, '').replace(/\[\[([^\]]*)\]\]/g, (m, a) => { const ok = a.split('|'); if (k++ === 0) { ans = ok.filter(Boolean); return '_____'; } return ok[0]; });
    if (!ans || !ans.length) return null;
    return { t: 'type', p: plain(p), ans, sub: (hint ? hint + ' · ' : '') + sub };
  }
  if (x.type === 'type') return { t: 'type', p: it.q.replace(/\[([^\]]*)\]/g, '»$1«'), ans: it.ok, sub: it.pre || it.end ? `${x.instr} – Schreib nur den Rest: „${it.pre ? it.pre + ' ' : ''}…${it.end}“` : x.instr };
  if (x.type === 'order') {
    if (it.ok.length > 1) return null;
    let rest = it.ok[0]; const sol = [];
    for (let g = 0; rest && g < 20; g++) { const t = it.tiles.filter(t => !sol.includes(t) && (rest === t || rest.startsWith(t + ' '))).sort((a, b) => b.length - a.length)[0]; if (!t) return null; sol.push(t); rest = rest.slice(t.length).trim(); }
    let o = shuffle(sol); for (let g = 0; g < 6 && o.join(' ') === sol.join(' '); g++) o = shuffle(sol);
    return { t: 'order', p: 'Bring die Teile in die richtige Reihenfolge.', sub: `${sub} · Satzende: „${it.end}“`, o, sol };
  }
  if (x.type === 'match') { const o = shuffle([it.r, ...shuffle(x.items.filter(y => y.r !== it.r).map(y => y.r)).slice(0, 3)]); return { t: 'mc', p: it.l, o, c: o.indexOf(it.r), sub }; }
  if (x.type === 'cases') {
    const tags = [...it.matchAll(/\{([nda]):([^}]*)\}/g)]; if (!tags.length) return null;
    const m = tags[Math.floor(Math.random() * tags.length)], o = ['Nominativ', 'Akkusativ', 'Dativ'];
    return { t: 'mc', p: `Welcher Fall ist „${m[2]}“?`, o, c: o.indexOf(CASE[m[1]]), sub: plain(it) };
  }
  return null;
}
async function quiz(n, count, wordIds) {
  if (!READY[n] || !allowed(n)) return [];
  const user=acct()?.id,epoch=lessonEpoch;
  const c = await loadChapter(n), pool = [];
  if(c.vocabularyVersion===2){await window.loadVocabulary();if(!allowed(n)||acct()?.id!==user||epoch!==lessonEpoch)return [];return window.C1_VOCAB.questions(c,wordIds,count||10);}
  for (const x of c.exercises) {
    if (x.type === 'free' || x.quiz === false) continue;
    // Matching questions need the alternatives from this exact draw, even
    // when a game starts directly from the menu and no lesson was rendered.
    const round = x.gen ? {...x, items:x.gen()} : x;
    for (const it of round.items) {
      const q = toQuestions(round, it);
      if (q && (q.o === undefined || q.c >= 0 || q.t === 'order')) pool.push(q);
    }
  }
  // a fair mix: shuffle, but spread the exercise types
  return shuffle(pool).slice(0, count || 10);
}
// chapters for games and assignments: the learner's levels – or all of them while no level is unlocked yet (games are open to everyone)
const chapterList = () => { const all = GROUPS.flatMap(g => g.ch.filter(c => READY[c[0]]).map(c => ({ n: c[0], title: c[1], group: g.t, level: c[3], vocab: !!g.vocab, ref: !!g.ref, no: g.vocab ? topicNo(c[0]) : gNo(c[0]) }))), mine = all.filter(c => allowed(c.n));
  return mine; };
// open the Spiele setup with this chapter already chosen as the question source
function practice(kind) {
  if (!cur) return; const k = 'gd_gset_' + kind;
  let st = {}; try { st = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) {}
  delete st.wordIds;Object.assign(st, { src: 'gram', id: String(cur.n), title: cur.title }); try { localStorage.setItem(k, JSON.stringify(st)); } catch (e) {}
  location.hash = '#/play/' + kind;
}

/* ---------- shared helpers for Wortschatz topics ---------- */
const VKIT = {
  pick: (arr, n) => shuffle(arr).slice(0, n),
  // small scenes for word cards (200 × 150) and ready-made people
  figs(K) {
    const F = {};
    F.svg = (inner, label) => `<svg viewBox="0 0 200 150" role="img" aria-label="${H(label || '')}"><circle cx="100" cy="84" r="60" fill="var(--sky1)"/><ellipse cx="100" cy="143" rx="78" ry="5" fill="var(--ink)" opacity=".08"/>${inner}</svg>`;
    F.dim = t => `<g opacity=".38">${t}</g>`;
    F.man = (x, o = {}) => K.person(Object.assign({ x, y: 142, s: .6, shirt: 'var(--akk)', skin: 3, hair: 'short', hc: 'var(--hair2)' }, o));
    F.woman = (x, o = {}) => K.person(Object.assign({ x, y: 142, s: .58, shirt: 'var(--nom)', dress: 'var(--nom)', skin: 4, hair: 'long', hc: 'var(--hair3)' }, o));
    F.boy = (x, o = {}) => K.person(Object.assign({ x, y: 142, s: .42, shirt: 'var(--dat)', skin: 1, hair: 'short', hc: 'var(--hair2)' }, o));
    F.girl = (x, o = {}) => K.person(Object.assign({ x, y: 142, s: .42, shirt: 'var(--sun)', dress: 'var(--sun)', skin: 2, hair: 'long', hc: 'var(--hair4)' }, o));
    F.grandpa = (x, o = {}) => K.person(Object.assign({ x, y: 142, s: .58, shirt: 'var(--metal)', skin: 4, hair: 'white', glasses: 1, beard: 'var(--hair1)' }, o));
    F.grandma = (x, o = {}) => K.person(Object.assign({ x, y: 142, s: .56, shirt: 'var(--dat)', dress: 'var(--dat)', skin: 1, hair: 'bun', hc: 'var(--hair1)', glasses: 1 }, o));
    F.heart = (x, y, sc = 1, c = 'var(--die)') => `<path transform="translate(${x} ${y}) scale(${sc})" d="M0 6C-14 -4 -12 -16 -5 -16C-2 -16 0 -13 0 -11C0 -13 2 -16 5 -16C12 -16 14 -4 0 6Z" fill="${c}"/>`;
    F.bag = (x, y, c = 'var(--die)') => `<g><rect x="${x - 11}" y="${y - 14}" width="22" height="26" rx="5" fill="${c}"/><path d="M${x - 6} ${y - 14}v-5q6 -6 12 0v5" stroke="${c}" stroke-width="2.5" fill="none"/><rect x="${x - 7}" y="${y - 3}" width="14" height="8" rx="2" fill="var(--card)" opacity=".5"/></g>`;
    F.book = (x, y, c = 'var(--der)') => `<g transform="translate(${x} ${y})"><path d="M-16 -10q8 -4 16 0q8 -4 16 0v20q-8 -4 -16 0q-8 -4 -16 0z" fill="var(--card)" stroke="${c}" stroke-width="2"/><path d="M0 -10v20" stroke="${c}" stroke-width="2"/></g>`;
    return F;
  },

  tile: (icon, x) => `<span class="vk-ico ${x && x.ar && !x.pf ? x.ar : x && x.pf ? 'die' : 'x'}">${icn(icon)}</span>`,
  lab: x => (x.ar ? x.ar + ' ' : '') + x.w,
  // standard practice for every topic: picture quiz, articles, plural, English -> German
  extras(W, o = {}) {
    const BY = Object.fromEntries(W.map(x => [x.w, x])), lab = VKIT.lab, NOUNS = W.filter(x => x.ps === 'n'), pick = VKIT.pick;
    const same = o.same || [], clash = (a, b) => a === b || same.some(g => g.includes(a) && g.includes(b)) || BY[a].en[0] === BY[b].en[0];
    const EN2 = {}; W.forEach(x => x.en.forEach(e => (EN2[e] = EN2[e] || []).push(x)));
    const out = [];
    if (o.picq && o.picq.length >= 4) out.push({ id: 'm1', more: true, type: 'choice', title: 'Was ist das?', instr: 'Schauen Sie das Bild an und wählen Sie das passende Wort. Bei „Neu“ kommen andere Bilder.',
      gen: () => pick(o.picq, 6).map(w => `{p:${w}|${BY[w].en[0]}} ((${[w, ...pick(o.picq.filter(v => !clash(v, w)), 2)].map(v => lab(BY[v])).join('|')}))`) });
    if (NOUNS.length >= 6) out.push({ id: 'm2', more: true, type: 'choice', title: 'Der, die oder das?', instr: 'Wählen Sie den richtigen Artikel.',
      gen: () => pick(NOUNS.filter(x => x.ar), 8).map(x => `((${[x.ar, ...['der', 'die', 'das'].filter(a => a !== x.ar)].join('|')})) ${x.w}${x.pf ? ' (Plural)' : ''}`) });
    const PL = NOUNS.filter(x => x.pl && !x.sg && !x.pf);
    if (PL.length >= 6) out.push({ id: 'm3', more: true, type: 'fill', title: 'Einer – viele', instr: 'Schreiben Sie den Plural. Vorsicht: Manche Wörter bleiben gleich.',
      gen: () => pick(PL, 8).map(x => `(${x.en[0]}) ${lab(x)} → die [[${x.pl}]]`) });
    const EN = NOUNS.filter(x => x.ar && !(o.enSkip || []).includes(x.w));
    if (EN.length >= 6) out.push({ id: 'm4', more: true, type: 'type', title: 'Auf Deutsch, bitte!', instr: 'Schreiben Sie das deutsche Wort – Nomen mit Artikel (der, die oder das).',
      gen: () => pick(EN, 6).map(x => ({ q: `[${x.en[0]}]`, pre: '', end: '', ok: (EN2[x.en[0]] || [x]).filter(y => y.ps === 'n').map(lab) })) });
    return out;
  }
};
window.GRAM = {
  courseFeedback, gameFeedback,
  journey: {
    opening(n) { const o=openingOf({n}); return o && U(o.title); },
    invalidate() { bestCache=null; },
    exercises(n) { return (LESSON_EXERCISES[n] || []).filter(row=>!(row[2]&2)).map(([id,title])=>({id,title})); },
    async place() { await pullPlace(); return place(); },
    liv(n) {
      if (!livRoute(n) || !allowed(n)) return null;
      return {done:livDone(n), total:livScenes(n), full:livFull(n), begun:livBegun(n), seen:Number(livState(n)?.seen)||0};
    }
  },
  livCard, livCards, kit: VKIT, view, leave, base, quiz, list: chapterList, practice, homePlace, lessonEpoch: () => lessonEpoch, add(c) { CH[c.n] = c; }, filmVisual(n, v) { if (Number.isInteger(n) && v && typeof v === 'object') filmVisuals.set(n, v); }, allowed, chLevel,
  chapters: () => GROUPS.flatMap(g => g.ch.filter(c => READY[c[0]]).map(c => ({ n: c[0], title: c[1], kick: c[2], level: c[3], vocab: !!g.vocab, ref: !!g.ref, group: g.t, no: g.vocab ? topicNo(c[0]) : gNo(c[0]) })))
    .sort((a, b) => (a.vocab === b.vocab ? 0 : a.vocab ? -1 : 1) || (a.vocab ? LVS.indexOf(a.level) - LVS.indexOf(b.level) || a.n - b.n : 0)),   // grammar keeps the table-of-contents (learning) order
  requiredExercises: n => (LESSON_EXERCISES[n] || []).filter(row => !(row[2] & 2)).map(row => row[0]),
  async results() { await pull(); return attempts(true); },
  setPass(p) { PASS = p > 1 ? p / 100 : p; if (cur) render(cur); }, pass: () => PASS, refresh() { if (window.KONTO && KONTO.can && !KONTO.can(mode === 'v' ? 'vocab' : 'grammar')) return; if (mode && location.hash.match(/^#\/[gv](\/|$)/)) view(decodeURIComponent(location.hash.split('/').slice(2).join('/')), mode); },
  voc: {
    b2Play(n, k, j, button) {
      const w = CH[n]?.practiceEntries?.[k]; if (!w || !w.clips[j]) return;
      const text = [w.h, w.pair.slice(0,2).join(' '), w.talk[0], plain(w.talk[2]), w.note][j];
      vplay({w:text, au:b2Audio(w.clips[j])}, button);
    },
    open: (n, w) => CH[n] && vocabSheet(CH[n], w), play: (n, w, b) => { const x = CH[n] && CH[n].words.find(v => v.w === w); if (x) vplay(x, b); }, say: t => talk(t) }, _test: { b2Topic, b2Cards, findWord, norm, sentenceNorm, render, answers, inspectItem, attempts, best, help: (n, l, map) => helpMaps.set(n + ':' + l, map), store, PASS, CH,
  // answers every exercise with its own key; used to check new chapters ("ok" = all 100 %)
  async check(list) {
    const sl = ms => new Promise(r => setTimeout(r, ms)), report = {};
    for (const n of list) {
      location.hash = hashOf(n); for (let k = 0; k < 40 && !(CH[n] && cur === CH[n]); k++) await sl(120); await sl(150);
      const c = CH[n]; if (!c) { report[n] = 'NOT LOADED'; continue; }
      const r = []; if (!c.vocab && !heroOf(c) && !document.querySelector('.gr-art svg, .gr-art .gr-still')) r.push('no art');
      if (c.vocab && c.wordlist) { const inRows = new Set(c.wordlist.flatMap(g => g.rows.flat()).map(w => c.practiceEntries ? w : w.replace(/^(der|die|das|sich) /, '')));
        inRows.forEach(w => { if (!c.words.some(x => x.w === w)) r.push('row word missing: ' + w); }); c.words.forEach(x => { if (!inRows.has(x.w)) r.push('not in word list: ' + x.w); }); }
      for (const x of c.exercises) {
        const ue = $('ue-' + x.id); if (!ue) { r.push(x.id + ' missing'); continue; } if (x.type === 'free') continue;
        ue.querySelectorAll('.gr-it').forEach((el, i) => { const it = x.items[i];
          if (x.type === 'cases') el.querySelectorAll('.gr-tag').forEach(t => { for (let j = 0; j < { n: 1, d: 2, a: 3 }[t.dataset.k]; j++) t.click(); });
          if (x.type === 'choice') el.querySelectorAll('.gr-gap').forEach(g => [...g.querySelectorAll('button')].find(b => b.textContent === g.dataset.ok).click());
          if (x.type === 'fill') el.querySelectorAll('.gr-fill').forEach(f => f.value = JSON.parse(f.dataset.ok)[0]);
          if (x.type === 'type') el.querySelector('input,textarea').value = it.ok[0];
          if (x.type === 'select') el.querySelectorAll('input').forEach(input=>input.checked=it.ok.includes(it.options[+input.value]));
          if (x.type === 'match') el.querySelector('select').value = LET[x._opts.indexOf(it.r)];
          if (x.type === 'order') { let rest = it.ok[0], g = 0; while (rest && g++ < 20) { const t = [...el.querySelectorAll('.gr-pool .gr-tile')].filter(t => rest === t.textContent || rest.startsWith(t.textContent + ' ')).sort((a, b) => b.textContent.length - a.textContent.length)[0]; if (!t) { r.push(x.id + ' item' + (i + 1) + ' cannot build: ' + rest); break; } t.click(); rest = rest.slice(t.textContent.length).trim(); } }
        });
        ue.querySelector('[data-act=check]').click(); await sl(30);
        const res = ue.querySelector('.gr-res').textContent, m = /(\d+) von (\d+)/.exec(res); if (!m || m[1] !== m[2]) r.push(x.id + ': ' + res);
      }
      report[n] = r.length ? r : 'ok';
    }
    try { localStorage.removeItem(LKEY); } catch (e) {} remote = null;
    return JSON.stringify(report);
  } } };
})();
