/* ============================================================
   Startbildschirm und Einstellungen
   Uhrzeit, App-Tipps, App-Suche und die Anzeige der Einrichtung.
   ============================================================ */

(function () {
  /* ---------- Uhrzeit und Datum ---------- */
  function aktualisiereZeit() {
    const jetzt = new Date();
    const minuten = String(jetzt.getMinutes()).padStart(2, "0");
    const zeit = jetzt.getHours() + ":" + minuten;

    document.getElementById("uhr").textContent = zeit;
    document.getElementById("statusZeit").textContent = zeit;

    document.getElementById("datum").textContent = jetzt.toLocaleDateString("de-DE", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
  }

  aktualisiereZeit();
  setInterval(aktualisiereZeit, 1000 * 10);

  /* ---------- Kurze Einblendung ---------- */
  let hinweisTimer;

  function zeigeHinweis(text) {
    const box = document.getElementById("hinweis");
    box.textContent = text;
    box.classList.add("aktiv");

    clearTimeout(hinweisTimer);
    hinweisTimer = setTimeout(() => box.classList.remove("aktiv"), 1900);
  }

  /* ---------- Einstellungen öffnen und schließen ---------- */
  const sheet = document.getElementById("sheet");

  function einstellungenOeffnen() {
    sheet.classList.add("offen");
    document.getElementById("appSuche").value = "";
    trefferZeichnen("");
  }

  function einstellungenSchliessen() {
    sheet.classList.remove("offen");
  }

  document.getElementById("sheetZu").addEventListener("click", einstellungenSchliessen);

  document.getElementById("einrichtungNeu").addEventListener("click", () => {
    if (window.einrichtungNeuStarten) window.einrichtungNeuStarten();
  });

  document.addEventListener("keydown", (ereignis) => {
    if (ereignis.key === "Escape") einstellungenSchliessen();
  });

  /* ---------- App-Suche in den Einstellungen ---------- */
  const tasten = Array.from(document.querySelectorAll(".apps .app"));
  const trefferFeld = document.getElementById("treffer");
  const appSuche = document.getElementById("appSuche");

  function appDaten() {
    return tasten.map((knopf) => {
      const symbol = knopf.querySelector(".symbol");
      const farbe = Array.from(symbol.classList).find((klasse) => klasse.indexOf("f-") === 0);
      return {
        id: knopf.dataset.app,
        name: knopf.dataset.name,
        farbe: farbe,
        bild: symbol.innerHTML
      };
    });
  }

  function trefferZeichnen(suche) {
    const text = suche.trim().toLowerCase();
    const passend = appDaten().filter((app) => app.name.toLowerCase().includes(text));

    trefferFeld.innerHTML = "";

    if (text === "") return;

    if (passend.length === 0) {
      const leer = document.createElement("div");
      leer.className = "treffer-leer";
      leer.textContent = "Keine App gefunden.";
      trefferFeld.appendChild(leer);
      return;
    }

    passend.forEach((app) => {
      const zeile = document.createElement("button");
      zeile.type = "button";
      zeile.className = "treffer-zeile";
      zeile.innerHTML =
        '<span class="treffer-symbol ' + app.farbe + '">' + app.bild + "</span>" +
        "<span>" + app.name + "</span>";

      zeile.addEventListener("click", () => {
        if (app.id === "einstellungen") {
          einstellungenSchliessen();
          return;
        }
        zeigeHinweis(app.name + " ist noch nicht gebaut");
      });

      trefferFeld.appendChild(zeile);
    });
  }

  appSuche.addEventListener("input", () => trefferZeichnen(appSuche.value));

  /* ---------- Apps antippen ---------- */
  tasten.forEach((knopf) => {
    knopf.addEventListener("click", () => {
      if (knopf.dataset.app === "einstellungen") {
        einstellungenOeffnen();
        return;
      }
      zeigeHinweis(knopf.dataset.name + " ist noch nicht gebaut");
    });
  });

  document.querySelector(".widget-knopf").addEventListener("click", () => {
    zeigeHinweis("Musik ist noch nicht gebaut");
  });

  /* ---------- Einrichtung anwenden ---------- */
  window.wendeKonfigAn = function (konfiguration) {
    const name = konfiguration.name && konfiguration.name.length > 0
      ? konfiguration.name
      : "nicht gesetzt";

    const sprache = konfiguration.spracheName || "nicht gesetzt";
    const pin = konfiguration.pinGesetzt ? "gesetzt" : "nicht gesetzt";

    document.getElementById("zeigeName").textContent = name;
    document.getElementById("zeigeSprache").textContent = sprache;
    document.getElementById("zeigePin").textContent = pin;
  };
})();
