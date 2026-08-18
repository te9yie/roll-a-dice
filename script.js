(() => {
  "use strict";

  const HISTORY_LIMIT = 6;
  const HISTORY_KEY = "dice-roll-history";

  const scene = document.getElementById("scene");
  const cube = document.getElementById("cube");
  const rollBtn = document.getElementById("roll-btn");
  const historyList = document.getElementById("history-list");
  const historyEmpty = document.getElementById("history-empty");

  // Cube rotation (deg) that brings each face's pip pattern to face the camera.
  const TARGET_ANGLES = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: -90 },
    3: { x: -90, y: 0 },
    4: { x: 90, y: 0 },
    5: { x: 0, y: 90 },
    6: { x: 0, y: 180 },
  };

  let rotX = 0;
  let rotY = 0;
  let rolling = false;
  let history = loadHistory();

  renderHistory();

  rollBtn.addEventListener("click", roll);
  scene.addEventListener("click", roll);
  scene.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      roll();
    }
  });

  function roll() {
    if (rolling) return;
    rolling = true;
    rollBtn.disabled = true;

    const value = 1 + Math.floor(Math.random() * 6);
    const target = TARGET_ANGLES[value];

    const deltaX = mod(target.x - rotX, 360);
    const deltaY = mod(target.y - rotY, 360);
    const extraX = 360 * (2 + Math.floor(Math.random() * 3));
    const extraY = 360 * (2 + Math.floor(Math.random() * 3));

    rotX += deltaX + extraX;
    rotY += deltaY + extraY;

    cube.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;

    cube.addEventListener(
      "transitionend",
      () => {
        rolling = false;
        rollBtn.disabled = false;
        addToHistory(value);
      },
      { once: true }
    );
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function addToHistory(value) {
    history.unshift(value);
    if (history.length > HISTORY_LIMIT) {
      history.length = HISTORY_LIMIT;
    }
    saveHistory();

    historyEmpty.hidden = true;
    const li = createHistoryItem(value);
    li.classList.add("history-item--new");
    li.addEventListener(
      "animationend",
      () => li.classList.remove("history-item--new"),
      { once: true }
    );
    historyList.prepend(li);

    while (historyList.children.length > HISTORY_LIMIT) {
      historyList.lastElementChild.remove();
    }
  }

  function renderHistory() {
    historyList.innerHTML = "";
    historyEmpty.hidden = history.length > 0;
    for (const value of history) {
      historyList.appendChild(createHistoryItem(value));
    }
  }

  function createHistoryItem(value) {
    const li = document.createElement("li");
    li.textContent = String(value);
    return li;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, HISTORY_LIMIT) : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // storage unavailable (e.g. private browsing) — ignore
    }
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("Service worker registration failed:", err);
      });
    });
  }
})();
