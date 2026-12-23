/* ============================================================
   Home screen and settings
   Clock, app taps, app search and the setup values.
   ============================================================ */

(function () {
  /* ---------- clock and date ---------- */
  function updateClock() {
    const now = new Date();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const time = now.getHours() + ":" + minutes;

    document.getElementById("clock").textContent = time;
    document.getElementById("statusTime").textContent = time;

    document.getElementById("date").textContent = now.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
  }

  updateClock();
  setInterval(updateClock, 1000 * 10);

  /* ---------- short toast ---------- */
  let toastTimer;

  function showToast(text) {
    const box = document.getElementById("toast");
    box.textContent = text;
    box.classList.add("active");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("active"), 1900);
  }

  /* ---------- open and close settings ---------- */
  const sheet = document.getElementById("sheet");

  function openSettings() {
    sheet.classList.add("open");
    document.getElementById("appSearch").value = "";
    renderResults("");
  }

  function closeSettings() {
    sheet.classList.remove("open");
  }

  document.getElementById("sheetClose").addEventListener("click", closeSettings);

  document.getElementById("restartSetup").addEventListener("click", () => {
    if (window.restartSetup) window.restartSetup();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSettings();
  });

  /* ---------- app search inside settings ---------- */
  const appButtons = Array.from(document.querySelectorAll(".apps .app"));
  const resultsBox = document.getElementById("results");
  const appSearch = document.getElementById("appSearch");

  function appData() {
    return appButtons.map((button) => {
      const symbol = button.querySelector(".symbol");
      const color = Array.from(symbol.classList).find((name) => name.indexOf("f-") === 0);
      return {
        id: button.dataset.app,
        name: button.dataset.name,
        color: color,
        icon: symbol.innerHTML
      };
    });
  }

  function renderResults(query) {
    const text = query.trim().toLowerCase();
    const matches = appData().filter((app) => app.name.toLowerCase().includes(text));

    resultsBox.innerHTML = "";

    if (text === "") return;

    if (matches.length === 0) {
      const empty = document.createElement("div");
      empty.className = "result-empty";
      empty.textContent = "No app found.";
      resultsBox.appendChild(empty);
      return;
    }

    matches.forEach((app) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "result-row";
      row.innerHTML =
        '<span class="result-icon ' + app.color + '">' + app.icon + "</span>" +
        "<span>" + app.name + "</span>";

      row.addEventListener("click", () => {
        if (app.id === "settings") {
          closeSettings();
          return;
        }
        showToast(app.name + " is not built yet");
      });

      resultsBox.appendChild(row);
    });
  }

  appSearch.addEventListener("input", () => renderResults(appSearch.value));

  /* ---------- tapping apps ---------- */
  appButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.app === "settings") {
        openSettings();
        return;
      }
      showToast(button.dataset.name + " is not built yet");
    });
  });

  document.querySelector(".widget-button").addEventListener("click", () => {
    showToast("Music is not built yet");
  });

  /* ---------- apply the setup ---------- */
  window.applyConfig = function (config) {
    const name = config.name && config.name.length > 0 ? config.name : "not set";
    const language = config.languageName || "not set";
    const pin = config.pinSet ? "set" : "not set";

    document.getElementById("showName").textContent = name;
    document.getElementById("showLanguage").textContent = language;
    document.getElementById("showPin").textContent = pin;
  };
})();
