/* ============================================================
   Setup on first start
   Flow: welcome, language, name, PIN, done.
   Everything runs in the browser. No device is started.
   ============================================================ */

(function () {
  const STORAGE_KEY = "terrain-os-config";

  const boot = document.getElementById("boot");
  const content = document.getElementById("bootContent");
  const stepDots = document.getElementById("bootSteps");
  const nextButton = document.getElementById("nextButton");
  const laterButton = document.getElementById("laterButton");
  const backButton = document.getElementById("backButton");

  const sections = Array.from(document.querySelectorAll(".step"));
  const lastStep = sections.length - 1;

  // What the user picks during setup
  const selection = {
    language: "",
    languageName: "",
    name: "",
    pinSet: false
  };

  let currentStep = 0;

  /* ---------- dots at the top ---------- */
  const visibleSteps = 3; // language, name, PIN
  for (let i = 0; i < visibleSteps; i++) {
    stepDots.appendChild(document.createElement("i"));
  }

  function updateDots() {
    const dots = stepDots.querySelectorAll("i");
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", currentStep >= i + 1);
    });
  }

  /* ---------- show a step ---------- */
  function showStep(number) {
    currentStep = Math.max(0, Math.min(number, lastStep));

    sections.forEach((section, i) => {
      section.hidden = i !== currentStep;
    });

    content.scrollTop = 0;
    backButton.hidden = currentStep === 0;

    // "Later" exists only for name and PIN
    laterButton.hidden = !(currentStep === 2 || currentStep === 3);

    nextButton.textContent = currentStep === lastStep ? "Get started" : "Continue";

    updateNextButton();
    updateDots();

    if (currentStep === 4) buildSummary();
  }

  /* ---------- when may the user continue? ---------- */
  function canContinue() {
    if (currentStep === 1) return selection.language !== "";      // language is required
    if (currentStep === 2) return nameField.value.trim().length > 0;  // name or "Later"
    if (currentStep === 3) return pinField.value.trim().length > 0;   // PIN or "Later"
    return true;
  }

  function updateNextButton() {
    nextButton.disabled = !canContinue();
  }

  /* ---------- language ---------- */
  const languageList = document.getElementById("languageList");
  const languageSearch = document.getElementById("languageSearch");

  const allLanguages = (window.LANGUAGES || [])
    .slice()
    .sort((a, b) => a[1].localeCompare(b[1], "en"));

  function renderLanguages() {
    const query = languageSearch.value.trim().toLowerCase();
    const matches = allLanguages.filter((entry) => entry[1].toLowerCase().includes(query));

    languageList.innerHTML = "";

    if (matches.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-note";
      empty.textContent = "No language found.";
      languageList.appendChild(empty);
      return;
    }

    matches.forEach(([code, name]) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "language-row" + (selection.language === code ? " selected" : "");
      row.innerHTML =
        "<span>" + name + "</span>" +
        '<svg class="language-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"></path></svg>';

      row.addEventListener("click", () => {
        selection.language = code;
        selection.languageName = name;
        renderLanguages();
        updateNextButton();
      });

      languageList.appendChild(row);
    });
  }

  languageSearch.addEventListener("input", renderLanguages);

  /* ---------- name and PIN ---------- */
  const nameField = document.getElementById("nameField");
  const pinField = document.getElementById("pinField");

  nameField.addEventListener("input", () => {
    selection.name = nameField.value.trim();
    updateNextButton();
  });

  pinField.addEventListener("input", updateNextButton);

  // Enter should move on
  [nameField, pinField].forEach((field) => {
    field.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && canContinue()) {
        nextButton.click();
      }
    });
  });

  /* ---------- summary at the end ---------- */
  function buildSummary() {
    const box = document.getElementById("summary");
    const rows = [
      ["Language", selection.languageName || "none"],
      ["Name", selection.name || "skipped"],
      ["PIN", selection.pinSet ? "set" : "skipped"]
    ];

    box.innerHTML = "";
    rows.forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "summary-row";
      row.innerHTML = "<span>" + label + "</span><span>" + value + "</span>";
      box.appendChild(row);
    });
  }

  /* ---------- continue, later, back ---------- */
  nextButton.addEventListener("click", () => {
    if (!canContinue()) return;

    if (currentStep === 2) {
      selection.name = nameField.value.trim();
    }

    if (currentStep === 3) {
      // The PIN is deliberately not stored. Only the note remains.
      selection.pinSet = pinField.value.trim().length > 0;
      pinField.value = "";
    }

    if (currentStep === lastStep) {
      finishSetup();
      return;
    }

    showStep(currentStep + 1);
  });

  laterButton.addEventListener("click", () => {
    if (currentStep === 2) {
      selection.name = "";
      nameField.value = "";
      showStep(3);
      return;
    }
    if (currentStep === 3) {
      selection.pinSet = false;
      pinField.value = "";
      showStep(4);
    }
  });

  backButton.addEventListener("click", () => showStep(currentStep - 1));

  /* ---------- finish ---------- */
  function finishSetup() {
    const config = {
      language: selection.language,
      languageName: selection.languageName,
      name: selection.name,
      pinSet: selection.pinSet,
      setUpAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (error) {
      // Without storage the preview still works, it just forgets.
    }

    boot.hidden = true;
    document.body.classList.add("started");
    window.applyConfig(config);
  }

  /* ---------- view files ---------- */
  const filesLayer = document.getElementById("filesLayer");
  const fileList = document.getElementById("fileList");
  const fileView = document.getElementById("fileView");
  const fileContent = document.getElementById("fileContent");
  const fileName = document.getElementById("fileName");
  const fileMeta = document.getElementById("fileMeta");

  function sizeLabel(bytes) {
    if (bytes < 1024) return bytes + " B";
    return (bytes / 1024).toFixed(1) + " kB";
  }

  function renderFiles() {
    const files = window.FILES || {};
    fileList.innerHTML = "";

    const names = Object.keys(files);
    if (names.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-note";
      empty.textContent = "No file list found. Please run tools/generate-files.py.";
      fileList.appendChild(empty);
      return;
    }

    names.forEach((name) => {
      const file = files[name];
      const row = document.createElement("button");
      row.type = "button";
      row.className = "file-row";
      row.innerHTML =
        "<span>" + name + "</span>" +
        '<span class="file-meta">' + sizeLabel(file.size) + "</span>";

      row.addEventListener("click", () => {
        fileName.textContent = name;
        fileMeta.textContent = file.language + " · " + sizeLabel(file.size);
        fileContent.textContent = file.content;
        fileList.hidden = true;
        fileView.hidden = false;
        filesLayer.scrollTop = 0;
      });

      fileList.appendChild(row);
    });
  }

  document.getElementById("openFiles").addEventListener("click", () => {
    renderFiles();
    fileList.hidden = false;
    fileView.hidden = true;
    filesLayer.hidden = false;
  });

  document.getElementById("filesBack").addEventListener("click", () => {
    filesLayer.hidden = true;
  });

  document.getElementById("fileBack").addEventListener("click", () => {
    fileView.hidden = true;
    fileList.hidden = false;
  });

  /* ---------- start ---------- */
  // Waits until the home screen file is loaded as well.
  function start() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch (error) {
      saved = null;
    }

    if (saved) {
      boot.hidden = true;
      document.body.classList.add("started");
      window.applyConfig(saved);
    } else {
      // first start: show the setup
      renderLanguages();
      showStep(0);
      boot.hidden = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  // lets the settings restart the setup
  window.restartSetup = function () {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // never mind
    }
    location.reload();
  };
})();
