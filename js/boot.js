/* ============================================================
   Einrichtung beim ersten Start
   Ablauf: Begrüßung, Sprache, Name, PIN, Fertig.
   Alles läuft im Browser. Es wird kein Gerät gestartet.
   ============================================================ */

(function () {
  const SPEICHER = "mein-os-config";

  const boot = document.getElementById("boot");
  const inhalt = document.getElementById("bootInhalt");
  const schrittePunkte = document.getElementById("bootSchritte");
  const knopfWeiter = document.getElementById("bootWeiter");
  const knopfSpate = document.getElementById("bootSpate");
  const knopfZurueck = document.getElementById("bootZurueck");

  const abschnitte = Array.from(document.querySelectorAll(".schritt"));
  const letzterSchritt = abschnitte.length - 1;

  // Was der Nutzer in der Einrichtung auswählt
  const auswahl = {
    sprache: "",
    spracheName: "",
    name: "",
    pinGesetzt: false
  };

  let aktuell = 0;

  /* ---------- Punkte oben ---------- */
  const sichtbareSchritte = 3; // Sprache, Name, PIN
  for (let i = 0; i < sichtbareSchritte; i++) {
    schrittePunkte.appendChild(document.createElement("i"));
  }

  function punkteAktualisieren() {
    const punkte = schrittePunkte.querySelectorAll("i");
    punkte.forEach((punkt, i) => {
      const gefuellt = aktuell >= i + 1;
      punkt.classList.toggle("aktiv", gefuellt);
    });
  }

  /* ---------- Schritt anzeigen ---------- */
  function zeigeSchritt(nummer) {
    aktuell = Math.max(0, Math.min(nummer, letzterSchritt));

    abschnitte.forEach((abschnitt, i) => {
      abschnitt.hidden = i !== aktuell;
    });

    inhalt.scrollTop = 0;
    knopfZurueck.hidden = aktuell === 0;

    // "Später" gibt es nur bei Name und PIN
    knopfSpate.hidden = !(aktuell === 2 || aktuell === 3);

    knopfWeiter.textContent = aktuell === letzterSchritt ? "Los geht's" : "Weiter";

    knopfWeiterAktualisieren();
    punkteAktualisieren();

    if (aktuell === 4) zusammenfassungBauen();
  }

  /* ---------- Wann darf man weiter? ---------- */
  function weiterErlaubt() {
    if (aktuell === 1) return auswahl.sprache !== "";            // Sprache ist Pflicht
    if (aktuell === 2) return feldName.value.trim().length > 0;   // Name: Text oder "Später"
    if (aktuell === 3) return feldPin.value.trim().length > 0;    // PIN: Eingabe oder "Später"
    return true;
  }

  function knopfWeiterAktualisieren() {
    knopfWeiter.disabled = !weiterErlaubt();
  }

  /* ---------- Sprache ---------- */
  const spracheListe = document.getElementById("spracheListe");
  const spracheSuche = document.getElementById("spracheSuche");

  const alleSprachen = (window.SPRACHEN || [])
    .slice()
    .sort((a, b) => a[1].localeCompare(b[1], "de"));

  function sprachenZeichnen() {
    const suche = spracheSuche.value.trim().toLowerCase();
    const passend = alleSprachen.filter((s) => s[1].toLowerCase().includes(suche));

    spracheListe.innerHTML = "";

    if (passend.length === 0) {
      const leer = document.createElement("div");
      leer.className = "sprache-leer";
      leer.textContent = "Keine Sprache gefunden.";
      spracheListe.appendChild(leer);
      return;
    }

    passend.forEach(([kürzel, name]) => {
      const zeile = document.createElement("button");
      zeile.type = "button";
      zeile.className = "sprache-zeile" + (auswahl.sprache === kürzel ? " gewaehlt" : "");
      zeile.innerHTML =
        "<span>" + name + "</span>" +
        '<svg class="sprache-haken" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"></path></svg>';

      zeile.addEventListener("click", () => {
        auswahl.sprache = kürzel;
        auswahl.spracheName = name;
        sprachenZeichnen();
        knopfWeiterAktualisieren();
      });

      spracheListe.appendChild(zeile);
    });
  }

  spracheSuche.addEventListener("input", sprachenZeichnen);

  /* ---------- Name und PIN ---------- */
  const feldName = document.getElementById("feldName");
  const feldPin = document.getElementById("feldPin");

  feldName.addEventListener("input", () => {
    auswahl.name = feldName.value.trim();
    knopfWeiterAktualisieren();
  });

  feldPin.addEventListener("input", knopfWeiterAktualisieren);

  // Enter soll weitergehen
  [feldName, feldPin].forEach((feld) => {
    feld.addEventListener("keydown", (ereignis) => {
      if (ereignis.key === "Enter" && weiterErlaubt()) {
        knopfWeiter.click();
      }
    });
  });

  /* ---------- Zusammenfassung am Ende ---------- */
  function zusammenfassungBauen() {
    const box = document.getElementById("zusammenfassung");
    const zeilen = [
      ["Sprache", auswahl.spracheName || "keine"],
      ["Name", auswahl.name || "übersprungen"],
      ["PIN", auswahl.pinGesetzt ? "gesetzt" : "übersprungen"]
    ];

    box.innerHTML = "";
    zeilen.forEach(([titel, wert]) => {
      const zeile = document.createElement("div");
      zeile.className = "z-zeile";
      zeile.innerHTML = "<span>" + titel + "</span><span>" + wert + "</span>";
      box.appendChild(zeile);
    });
  }

  /* ---------- Weiter, Später, Zurück ---------- */
  knopfWeiter.addEventListener("click", () => {
    if (!weiterErlaubt()) return;

    if (aktuell === 2) {
      auswahl.name = feldName.value.trim();
    }

    if (aktuell === 3) {
      // Die PIN wird absichtlich nicht gespeichert. Nur der Vermerk bleibt.
      auswahl.pinGesetzt = feldPin.value.trim().length > 0;
      feldPin.value = "";
    }

    if (aktuell === letzterSchritt) {
      abschliessen();
      return;
    }

    zeigeSchritt(aktuell + 1);
  });

  knopfSpate.addEventListener("click", () => {
    if (aktuell === 2) {
      auswahl.name = "";
      feldName.value = "";
      zeigeSchritt(3);
      return;
    }
    if (aktuell === 3) {
      auswahl.pinGesetzt = false;
      feldPin.value = "";
      zeigeSchritt(4);
    }
  });

  knopfZurueck.addEventListener("click", () => zeigeSchritt(aktuell - 1));

  /* ---------- Abschluss ---------- */
  function abschliessen() {
    const konfiguration = {
      sprache: auswahl.sprache,
      spracheName: auswahl.spracheName,
      name: auswahl.name,
      pinGesetzt: auswahl.pinGesetzt,
      eingerichtetAm: new Date().toISOString()
    };

    try {
      localStorage.setItem(SPEICHER, JSON.stringify(konfiguration));
    } catch (fehler) {
      // Ohne Speicher läuft die Vorschau trotzdem, nur ohne Erinnerung.
    }

    boot.hidden = true;
    document.body.classList.add("gestartet");
    window.wendeKonfigAn(konfiguration);
  }

  /* ---------- Dateien ansehen ---------- */
  const dateienEbene = document.getElementById("dateienEbene");
  const dateiListe = document.getElementById("dateiListe");
  const dateiAnsicht = document.getElementById("dateiAnsicht");
  const dateiInhalt = document.getElementById("dateiInhalt");
  const dateiName = document.getElementById("dateiName");
  const dateiMeta = document.getElementById("dateiMeta");

  function groesseText(bytes) {
    if (bytes < 1024) return bytes + " B";
    return (bytes / 1024).toFixed(1).replace(".", ",") + " kB";
  }

  function dateienZeichnen() {
    const dateien = window.DATEIEN || {};
    dateiListe.innerHTML = "";

    const namen = Object.keys(dateien);
    if (namen.length === 0) {
      const leer = document.createElement("div");
      leer.className = "sprache-leer";
      leer.textContent = "Keine Dateiliste gefunden. Bitte tools/dateien-erzeugen.py ausführen.";
      dateiListe.appendChild(leer);
      return;
    }

    namen.forEach((name) => {
      const datei = dateien[name];
      const zeile = document.createElement("button");
      zeile.type = "button";
      zeile.className = "datei-zeile";
      zeile.innerHTML =
        "<span>" + name + "</span>" +
        '<span class="datei-meta">' + groesseText(datei.groesse) + "</span>";

      zeile.addEventListener("click", () => {
        dateiName.textContent = name;
        dateiMeta.textContent = datei.sprache + " · " + groesseText(datei.groesse);
        dateiInhalt.textContent = datei.inhalt;
        dateiListe.hidden = true;
        dateiAnsicht.hidden = false;
        dateienEbene.scrollTop = 0;
      });

      dateiListe.appendChild(zeile);
    });
  }

  document.getElementById("dateienOeffnen").addEventListener("click", () => {
    dateienZeichnen();
    dateiListe.hidden = false;
    dateiAnsicht.hidden = true;
    dateienEbene.hidden = false;
  });

  document.getElementById("dateienZurueck").addEventListener("click", () => {
    dateienEbene.hidden = true;
  });

  document.getElementById("dateiZurueck").addEventListener("click", () => {
    dateiAnsicht.hidden = true;
    dateiListe.hidden = false;
  });

  /* ---------- Start ---------- */
  // Wartet, bis auch die Startbildschirm-Datei geladen ist.
  function starten() {
    let gespeichert = null;
    try {
      gespeichert = JSON.parse(localStorage.getItem(SPEICHER) || "null");
    } catch (fehler) {
      gespeichert = null;
    }

    if (gespeichert) {
      boot.hidden = true;
      document.body.classList.add("gestartet");
      window.wendeKonfigAn(gespeichert);
    } else {
      // Erststart: Einrichtung zeigen
      sprachenZeichnen();
      zeigeSchritt(0);
      boot.hidden = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", starten);
  } else {
    starten();
  }

  // Damit die Einstellungen die Einrichtung neu starten können
  window.einrichtungNeuStarten = function () {
    try {
      localStorage.removeItem(SPEICHER);
    } catch (fehler) {
      // egal
    }
    location.reload();
  };
})();
