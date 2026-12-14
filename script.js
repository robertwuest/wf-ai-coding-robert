// script.js – das Verhalten der Seite

// Zustand (state): Wie oft wurde schon geklickt?
let klicks = 0;

// Elemente aus index.html holen
const knopf = document.getElementById("knopf");
const ausgabe = document.getElementById("ausgabe");

// Wenn der Knopf geklickt wird: Zustand ändern und neu anzeigen
knopf.addEventListener("click", function () {
  klicks = klicks + 1;
  ausgabe.textContent = "Sie haben " + klicks + " Mal geklickt.";
});

// ---------------------------------------------------------------
// Kalendermodul
// ---------------------------------------------------------------

const monatsNamen = ["Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember"];
const wochentagsNamen = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

// Schaltjahr nach dem gregorianischen Kalender:
// durch 4 teilbar, aber nicht durch 100 – ausser durch 400 teilbar
function istSchaltjahr(jahr) {
  return (jahr % 4 === 0 && jahr % 100 !== 0) || jahr % 400 === 0;
}

// Anzahl Tage eines Monats (monat: 0 = Januar ... 11 = Dezember)
function tageImMonat(jahr, monat) {
  const tage = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (monat === 1 && istSchaltjahr(jahr)) {
    return 29;
  }
  return tage[monat];
}

// Wochentag des 1. des Monats, Montag = 0 ... Sonntag = 6
function ersterWochentag(jahr, monat) {
  const d = new Date(jahr, monat, 1);
  return (d.getDay() + 6) % 7;
}

// Datum als Text "JJJJ-MM-TT" (dient auch als Schlüssel für die Pendenzen)
function datumAlsText(jahr, monat, tag) {
  const m = String(monat + 1).padStart(2, "0");
  const t = String(tag).padStart(2, "0");
  return jahr + "-" + m + "-" + t;
}

// Zustand
const heute = new Date();
let angezeigtesJahr = heute.getFullYear();
let angezeigterMonat = heute.getMonth();
let gewaehltesDatum = null; // z. B. "2026-12-14"
let pendenzen = {};         // { "2026-12-14": [ { text: "...", erledigt: false } ] }

try {
  pendenzen = JSON.parse(localStorage.getItem("kalenderPendenzen")) || {};
} catch (fehler) {
  pendenzen = {};
}

// Elemente holen
const monatsNameFeld = document.getElementById("monatsName");
const jahrEingabe = document.getElementById("jahrEingabe");
const wochentageFeld = document.getElementById("wochentage");
const tageFeld = document.getElementById("tage");
const pendenzenBereich = document.getElementById("pendenzenBereich");
const pendenzenTitel = document.getElementById("pendenzenTitel");
const pendenzenFormular = document.getElementById("pendenzenFormular");
const pendenzenText = document.getElementById("pendenzenText");
const pendenzenListe = document.getElementById("pendenzenListe");

function speicherePendenzen() {
  localStorage.setItem("kalenderPendenzen", JSON.stringify(pendenzen));
}

// Monatsraster neu aufbauen. richtung: "vor", "zurueck" oder leer (keine Animation)
function zeigeMonat(richtung) {
  monatsNameFeld.textContent = monatsNamen[angezeigterMonat];
  jahrEingabe.value = angezeigtesJahr;
  tageFeld.innerHTML = "";

  // Leere Felder vor dem 1. des Monats
  for (let i = 0; i < ersterWochentag(angezeigtesJahr, angezeigterMonat); i++) {
    tageFeld.appendChild(document.createElement("div"));
  }

  const anzahlTage = tageImMonat(angezeigtesJahr, angezeigterMonat);
  for (let tag = 1; tag <= anzahlTage; tag++) {
    const datum = datumAlsText(angezeigtesJahr, angezeigterMonat, tag);
    const feld = document.createElement("div");
    feld.className = "tag";
    feld.textContent = tag;
    if (datum === datumAlsText(heute.getFullYear(), heute.getMonth(), heute.getDate())) {
      feld.classList.add("heute");
    }
    if (datum === gewaehltesDatum) {
      feld.classList.add("gewaehlt");
    }
    if (pendenzen[datum] && pendenzen[datum].length > 0) {
      feld.classList.add("hat-pendenzen");
    }
    feld.addEventListener("click", function () {
      gewaehltesDatum = datum;
      zeigeMonat();
      zeigePendenzen();
    });
    tageFeld.appendChild(feld);
  }

  // Animation neu starten
  tageFeld.classList.remove("von-rechts", "von-links");
  if (richtung) {
    void tageFeld.offsetWidth; // erzwingt, dass die Animation neu startet
    tageFeld.classList.add(richtung === "vor" ? "von-rechts" : "von-links");
  }
}

// Pendenzen des gewählten Tages anzeigen
function zeigePendenzen() {
  if (!gewaehltesDatum) {
    pendenzenBereich.hidden = true;
    return;
  }
  pendenzenBereich.hidden = false;
  pendenzenTitel.textContent = "Pendenzen am " + gewaehltesDatum;
  pendenzenListe.innerHTML = "";

  const liste = pendenzen[gewaehltesDatum] || [];
  liste.forEach(function (eintrag, nummer) {
    const zeile = document.createElement("li");
    if (eintrag.erledigt) {
      zeile.classList.add("erledigt");
    }

    const haken = document.createElement("input");
    haken.type = "checkbox";
    haken.checked = eintrag.erledigt;
    haken.addEventListener("change", function () {
      eintrag.erledigt = haken.checked;
      speicherePendenzen();
      zeigePendenzen();
    });

    const text = document.createElement("span");
    text.textContent = eintrag.text; // textContent: sicher gegen eingeschleusten HTML-Code

    const loeschen = document.createElement("button");
    loeschen.textContent = "Löschen";
    loeschen.addEventListener("click", function () {
      liste.splice(nummer, 1);
      if (liste.length === 0) {
        delete pendenzen[gewaehltesDatum];
      }
      speicherePendenzen();
      zeigePendenzen();
      zeigeMonat();
    });

    zeile.append(haken, text, loeschen);
    pendenzenListe.appendChild(zeile);
  });
}

// Einen Monat vor oder zurück (mit Jahreswechsel)
function wechsleMonat(schritt) {
  angezeigterMonat = angezeigterMonat + schritt;
  if (angezeigterMonat > 11) {
    angezeigterMonat = 0;
    angezeigtesJahr = angezeigtesJahr + 1;
  } else if (angezeigterMonat < 0) {
    angezeigterMonat = 11;
    angezeigtesJahr = angezeigtesJahr - 1;
  }
  zeigeMonat(schritt > 0 ? "vor" : "zurueck");
}

document.getElementById("monatVor").addEventListener("click", function () {
  wechsleMonat(1);
});
document.getElementById("monatZurueck").addEventListener("click", function () {
  wechsleMonat(-1);
});

// Jahr direkt einstellen
jahrEingabe.addEventListener("change", function () {
  const neuesJahr = parseInt(jahrEingabe.value, 10);
  if (neuesJahr >= 1000 && neuesJahr <= 9999) {
    angezeigtesJahr = neuesJahr;
  }
  zeigeMonat();
});

// Neue Pendenz speichern
pendenzenFormular.addEventListener("submit", function (ereignis) {
  ereignis.preventDefault();
  const text = pendenzenText.value.trim();
  if (text === "" || !gewaehltesDatum) {
    return;
  }
  if (!pendenzen[gewaehltesDatum]) {
    pendenzen[gewaehltesDatum] = [];
  }
  pendenzen[gewaehltesDatum].push({ text: text, erledigt: false });
  speicherePendenzen();
  pendenzenText.value = "";
  zeigePendenzen();
  zeigeMonat();
});

// Integrierter Testfall: prüft ein beliebiges Datum
document.getElementById("testKnopf").addEventListener("click", function () {
  const wert = document.getElementById("testDatum").value; // "JJJJ-MM-TT"
  const ausgabeFeld = document.getElementById("testAusgabe");
  if (wert === "") {
    ausgabeFeld.textContent = "Bitte ein Datum wählen.";
    return;
  }
  const teile = wert.split("-");
  const jahr = parseInt(teile[0], 10);
  const monat = parseInt(teile[1], 10) - 1;
  const tag = parseInt(teile[2], 10);

  const erwartet = new Date(jahr, monat + 1, 0).getDate(); // Kontrolle über das Date-Objekt
  const berechnet = tageImMonat(jahr, monat);
  const gueltig = tag >= 1 && tag <= berechnet;
  const stimmt = erwartet === berechnet;

  ausgabeFeld.textContent = wert + ": " + (istSchaltjahr(jahr) ? "Schaltjahr" : "kein Schaltjahr") +
    ", " + monatsNamen[monat] + " hat " + berechnet + " Tage, Datum " +
    (gueltig ? "gültig" : "UNGÜLTIG") + ". Test: " + (stimmt ? "OK" : "FEHLER");
});

zeigeMonat();
wochentagsNamen.forEach(function (name) {
  const feld = document.createElement("div");
  feld.textContent = name;
  wochentageFeld.appendChild(feld);
});
