function updatePageMetadata() {
  const parts = location.hash.slice(2).split("/");
  let word = "";
  try {
    if (parts[0] === "w") word = decodeURIComponent(parts.slice(1).join("/"));
  } catch {}
  const names = {
    start: ["Learn German", "Deutsch lernen"],
    privacy: ["Privacy and your data", "Datenschutz und deine Daten"],
    v: ["Vocabulary", "Wortschatz"],
    g: ["Grammar", "Grammatik"],
    lists: ["Revision lists", "Revisionslisten"],
    decks: ["Flashcards", "Lernkarten"],
    play: ["Play", "Spielen"],
    klasse: ["Classes & invitations", "Klassen & Einladungen"],
    settings: ["Settings", "Einstellungen"],
    kurs: ["My course", "Mein Kurs"],
    aufgaben: ["Assignments", "Aufgaben"],
    schule: ["School", "Schule"],
    admin: ["Owner dashboard", "Übersicht"],
    "": ["German dictionary", "Deutsches Wörterbuch"],
  };
  const title =
    word || (names[parts[0]] ? ui(...names[parts[0]]) : "Deutschklinik");
  const school = window.KONTO?.brand()?.name;
  document.title =
    title + " · " + (school || "Deutschklinik");
  const description = document.querySelector('meta[name="description"]');
  if (description)
    description.content = word
      ? ui(
          "Meanings, examples and pronunciation of " + word + ".",
          "Bedeutungen, Beispiele und Aussprache von " + word + ".",
        )
      : ui(
          "Learn German with vocabulary topics, grammar exercises, a dictionary, flashcards and practice games.",
          "Deutsch lernen mit Wortschatz-Themen, Grammatikübungen, Wörterbuch, Lernkarten und Lernspielen.",
        );
}
function privacyPage() {
  V().innerHTML = `<article class="ks-page">
    <h1>${ui("Privacy and your data", "Datenschutz und deine Daten")}</h1>
    <h2>${ui("Your account and practice", "Dein Konto und deine Übungen")}</h2>
    <p>${ui("Supabase stores your sign-in details, profile, lists, flashcards, custom quizzes and submitted practice attempts. Lists, cards and quizzes are private to your account. Authorized staff at your current school can read your profile and practice history, including earlier attempts.", "Supabase speichert Anmeldedaten, Profil, Listen, Lernkarten, eigene Quizze und eingereichte Übungsversuche. Listen, Karten und Quizze sind deinem Konto vorbehalten. Berechtigte Lehrkräfte deiner aktuellen Schule sehen dein Profil und deine Übungshistorie einschließlich früherer Versuche.")}</p>
    <p>${ui("Practice scores are checked in your browser. They are learning indicators.", "Übungsergebnisse werden im Browser geprüft. Sie dienen als Lernhinweise.")}</p>
    <h2>${ui("On this device", "Auf diesem Gerät")}</h2>
    <p>${ui("The browser keeps your session, guest work, account cache, pending saves and exercise attempts. Signing out hides your account work. Pending saves remain in a separate cache for that account until you sign in again. Offline dictionary files and pictures use browser caches. Clearing browser data can remove work that has not synchronized.", "Der Browser speichert Sitzung, Gastdaten, Kontocache, ausstehende Änderungen und Übungsversuche. Beim Abmelden werden Kontodaten ausgeblendet. Ausstehende Änderungen bleiben in einem getrennten Cache bis zur nächsten Anmeldung erhalten. Offline-Wörterbuch und Bilder liegen im Browsercache. Beim Löschen der Browserdaten können noch nicht synchronisierte Änderungen verloren gehen.")}</p>
    <h2>${ui("Optional services", "Optionale Dienste")}</h2>
    <p>${ui("Free-writing checks send the text you choose to check to LanguageTool after confirmation. Image and dictionary suggestions are processed by the Cloudflare Worker and its AI or photo providers. Public live-game rooms share nicknames, answers and scores with their participants. Use a nickname and avoid personal information in public rooms.", "Bei der Prüfung frei geschriebener Sätze wird der gewählte Text nach Bestätigung an LanguageTool gesendet. Bild- und Wörterbuchvorschläge verarbeitet der Cloudflare Worker mit KI- und Fotoanbietern. Öffentliche Live-Spiele teilen Spitznamen, Antworten und Punkte mit den Teilnehmenden. Verwende einen Spitznamen und vermeide persönliche Angaben in öffentlichen Räumen.")}</p>
    <p>${ui("Liv, the AI tutor, is optional. While you talk to her, what you say or type and the words of the open lesson go through Cloudflare to OpenAI, which writes her answers. Microsoft Azure, or ElevenLabs if you use a code, turns the answers into speech. If that service does not answer, or a chapter is not ready in its voice yet, Google does it. OpenAI may keep the conversation for up to 30 days to prevent misuse. We do not record it. We store only your minutes, your answer about your age or your parent’s agreement, and when it was given. Liv is for people aged 16 and over. At 16 and 17, a parent or guardian has to agree first and can take this back in Liv’s window at any time. Please do not tell her private things.", "Liv, die KI-Tutorin, ist freiwillig. Während du mit ihr sprichst, gehen deine Worte und die Wörter der offenen Lektion über Cloudflare an OpenAI, das ihre Antworten schreibt. Microsoft Azure, oder mit einem Code ElevenLabs, macht daraus Sprache. Antwortet dieser Dienst nicht oder ist ein Kapitel noch nicht in seiner Stimme aufgenommen, übernimmt Google. OpenAI darf das Gespräch bis zu 30 Tage aufbewahren, um Missbrauch zu verhindern. Wir nehmen nichts auf. Wir speichern nur deine Minuten, deine Antwort zum Alter oder die Zustimmung deiner Eltern und den Zeitpunkt. Liv ist für Personen ab 16 Jahren. Mit 16 und 17 muss zuerst ein Elternteil oder eine sorgeberechtigte Person zustimmen und kann das jederzeit in Livs Fenster widerrufen. Bitte erzähl ihr nichts Privates.")}</p>
    <p>${ui("The English translations of dictionary meanings and examples were prepared in advance with an AI model and are served from this site; they may contain errors. Entries added later are translated on request by Cloudflare Workers AI and cached for reuse, within daily limits. No private learner writing is included.", "Die englischen Übersetzungen der Bedeutungen und Beispiele wurden vorab mit einem KI-Modell erstellt und kommen von dieser Website; sie können Fehler enthalten. Später ergänzte Einträge übersetzt Cloudflare Workers AI bei Bedarf und speichert sie zur Wiederverwendung, mit täglichen Limits. Private Texte von Lernenden sind nicht enthalten.")}</p>
    <p>${ui("Fonts and icons load from Google Fonts and a public CDN. Pronunciation and photos may load from Wikimedia or stock-photo services. These services receive normal connection information when requested.", "Schriften und Symbole werden von Google Fonts und einem öffentlichen CDN geladen. Aussprache und Fotos können von Wikimedia oder Fotodiensten kommen. Die Dienste erhalten bei Abruf die üblichen Verbindungsdaten.")}</p>
    <h2>${ui("Export or request deletion", "Export oder Löschanfrage")}</h2>
    <p>${ui("Sign in and open your account to download your saved work and practice history. For account deletion, data-protection or school-sharing questions, contact us at <a href=\"mailto:support@deutschklinik.com\">support@deutschklinik.com</a>.", "Melde dich an und öffne dein Konto, um gespeicherte Daten und Übungshistorie herunterzuladen. Bei Fragen zur Kontolöschung, zum Datenschutz oder zur Weitergabe an Schulen erreichst du uns unter <a href=\"mailto:support@deutschklinik.com\">support@deutschklinik.com</a>.")}</p>
    <h2>${ui("Content sources", "Inhaltsquellen")}</h2>
    <p>${ui("Vocabulary lessons identify Wiktionary and Tatoeba and link to their sources. AI entries carry a separate label.", "Wortschatz-Themen nennen Wiktionary und Tatoeba und verlinken ihre Quellen. KI-Einträge sind gesondert gekennzeichnet.")}</p>
  </article>`;
}
