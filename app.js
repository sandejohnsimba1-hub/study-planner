const TOPICS_KEY = "study_planner_topics_v3";
const UNI_KEY = "study_planner_university_v3";
const SESSIONS_KEY = "study_planner_sessions_v3";
const LAST_SESSION_KEY = "study_planner_last_session_v1";
const THEME_KEY = "study_planner_theme_v1";

let topics = JSON.parse(localStorage.getItem(TOPICS_KEY)) || [];
let sessionsCompleted = Number(localStorage.getItem(SESSIONS_KEY)) || 0;
let lastSessionAt = localStorage.getItem(LAST_SESSION_KEY) || "";
let defaultSeconds = 25 * 60;
let remainingSeconds = defaultSeconds;
let timerInterval = null;

const printBtn = document.getElementById("printBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

const uniInput = document.getElementById("uniInput");
const navUniBadge = document.getElementById("navUniBadge");
const profileUni = document.getElementById("profileUni");
const footerUni = document.getElementById("footerUni");

const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const chips = document.querySelectorAll(".chip");

const topicForm = document.getElementById("topicForm");
const unitCode = document.getElementById("unitCode");
const topicInput = document.getElementById("topicInput");
const dateInput = document.getElementById("dateInput");
const confidenceInput = document.getElementById("confidenceInput");

const exportCsvBtn = document.getElementById("exportCsvBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const importJsonInput = document.getElementById("importJsonInput");

const searchInput = document.getElementById("searchInput");
const unitFilter = document.getElementById("unitFilter");
const topicList = document.getElementById("topicList");
const statsText = document.getElementById("statsText");
const progressBar = document.getElementById("progressBar");
const sessionsCount = document.getElementById("sessionsCount");
const lastSessionText = document.getElementById("lastSessionText");
const sortBtn = document.getElementById("sortBtn");
const clearDoneBtn = document.getElementById("clearDoneBtn");

printBtn.addEventListener("click", () => {
  window.print();
});

function applyTheme(theme) {
  const active = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", active);
  localStorage.setItem(THEME_KEY, active);
  if (active === "dark") {
    themeIcon.textContent = "☀️";
    themeLabel.textContent = "Light Mode";
  } else {
    themeIcon.textContent = "🌙";
    themeLabel.textContent = "Dark Mode";
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "dark";
  applyTheme(saved);
}

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

function initUniversity() {
  const savedUni = localStorage.getItem(UNI_KEY) || "Moi University";
  uniInput.value = savedUni;
  applyUniversityName(savedUni);
}

function applyUniversityName(name) {
  const clean = name.trim() || "Moi University";
  navUniBadge.textContent = clean;
  profileUni.textContent = `${clean} Student`;
  footerUni.textContent = clean;
  localStorage.setItem(UNI_KEY, clean);
}

uniInput.addEventListener("input", () => {
  applyUniversityName(uniInput.value);
});

function formatTime(secs) {
  const mins = String(Math.floor(secs / 60)).padStart(2, "0");
  const rem = String(secs % 60).padStart(2, "0");
  return `${mins}:${rem}`;
}

function renderTimer() {
  timerDisplay.textContent = formatTime(remainingSeconds);
}

function renderSessions() {
  sessionsCount.textContent = String(sessionsCompleted);
  lastSessionText.textContent = lastSessionAt
    ? `Last completed: ${lastSessionAt}`
    : "No sessions logged yet";
}

function startTimer() {
  if (timerInterval) return;
  startBtn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
    Active
  `;
  timerInterval = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      renderTimer();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      sessionsCompleted += 1;
      lastSessionAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      localStorage.setItem(SESSIONS_KEY, String(sessionsCompleted));
      localStorage.setItem(LAST_SESSION_KEY, lastSessionAt);
      renderSessions();
      startBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        Start
      `;
      alert("Deep Work session completed! Take a well-deserved break.");
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  startBtn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
    Start
  `;
}

function resetTimer() {
  pauseTimer();
  remainingSeconds = defaultSeconds;
  renderTimer();
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const mins = Number(chip.dataset.minutes);
    defaultSeconds = mins * 60;
    resetTimer();
  });
});

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

function saveTopics() {
  localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
}

function confidenceLabel(level) {
  if (level === 1) return "Low";
  if (level === 2) return "Medium";
  return "High";
}

function confidenceBadge(level) {
  if (level === 1) return `<span class="badge badge-low">Low Confidence</span>`;
  if (level === 2) return `<span class="badge badge-med">Medium Confidence</span>`;
  return `<span class="badge badge-high">High Confidence</span>`;
}

function countdownBadge(dateStr, done) {
  if (done) return `<span class="badge badge-high">Completed</span>`;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return "";
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdue = Math.abs(diffDays);
    return `<span class="badge badge-urgent">Overdue by ${overdue}d</span>`;
  }
  if (diffDays === 0) {
    return `<span class="badge badge-urgent">Due Today</span>`;
  }
  if (diffDays <= 3) {
    return `<span class="badge badge-soon">Due in ${diffDays}d</span>`;
  }
  return `<span class="badge badge-ontrack">${diffDays}d left</span>`;
}

function refreshUnitFilter() {
  const current = unitFilter.value;
  const units = [...new Set(topics.map((t) => t.unit))].sort();
  unitFilter.innerHTML = `<option value="ALL">All Course Units</option>`;
  units.forEach((u) => {
    const opt = document.createElement("option");
    opt.value = u;
    opt.textContent = u;
    unitFilter.appendChild(opt);
  });
  unitFilter.value = units.includes(current) ? current : "ALL";
}

function renderSummary() {
  const total = topics.length;
  const completed = topics.filter((t) => t.done).length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressBar.style.width = `${pct}%`;
  statsText.textContent = `${completed} of ${total} Topics Completed (${pct}%)`;
}

function renderTopics() {
  refreshUnitFilter();
  renderSummary();
  topicList.innerHTML = "";

  const selectedUnit = unitFilter.value;
  const query = searchInput.value.trim().toLowerCase();

  const visibleTopics = topics.filter((t) => {
    const matchesUnit = selectedUnit === "ALL" || t.unit === selectedUnit;
    const matchesQuery =
      !query ||
      t.unit.toLowerCase().includes(query) ||
      t.topic.toLowerCase().includes(query);
    return matchesUnit && matchesQuery;
  });

  if (visibleTopics.length === 0) {
    topicList.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
        <p>No revision topics match your current filter. Add a topic or clear your search.</p>
      </div>
    `;
    return;
  }

  visibleTopics.forEach((item) => {
    const li = document.createElement("li");
    li.className = `topic-item${item.done ? " done" : ""}`;
    li.innerHTML = `
      <div class="topic-meta">
        <div class="topic-title-row">
          <span class="unit-badge">${item.unit}</span>
          <span class="topic-text">${item.topic}</span>
        </div>
        <div class="topic-tags-row">
          ${countdownBadge(item.date, item.done)}
          ${confidenceBadge(item.confidence)}
          <span class="badge badge-date">Due: ${item.date}</span>
        </div>
      </div>
      <div class="topic-actions">
        <button class="btn btn-outline btn-sm" type="button" data-action="toggle" data-id="${item.id}">
          ${item.done ? "Undo" : "Complete"}
        </button>
        <button class="btn btn-outline btn-sm danger-text" type="button" data-action="delete" data-id="${item.id}">
          Delete
        </button>
      </div>
    `;
    topicList.appendChild(li);
  });
}

topicForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const newTopic = {
    id: Date.now(),
    unit: unitCode.value.trim().toUpperCase(),
    topic: topicInput.value.trim(),
    date: dateInput.value,
    confidence: Number(confidenceInput.value),
    done: false,
  };
  topics.unshift(newTopic);
  saveTopics();
  renderTopics();
  topicInput.value = "";
  unitCode.value = "";
});

unitFilter.addEventListener("change", renderTopics);
searchInput.addEventListener("input", renderTopics);

topicList.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === "toggle") {
    topics = topics.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  } else if (action === "delete") {
    topics = topics.filter((t) => t.id !== id);
  }
  saveTopics();
  renderTopics();
});

sortBtn.addEventListener("click", () => {
  topics.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.confidence - b.confidence;
  });
  saveTopics();
  renderTopics();
});

clearDoneBtn.addEventListener("click", () => {
  topics = topics.filter((t) => !t.done);
  saveTopics();
  renderTopics();
});

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

exportCsvBtn.addEventListener("click", () => {
  if (topics.length === 0) {
    alert("Add at least one revision topic before exporting.");
    return;
  }
  const rows = [["Unit Code", "Topic", "Target Date", "Confidence", "Completed"]];
  topics.forEach((t) => {
    rows.push([
      `"${t.unit.replaceAll('"', '""')}"`,
      `"${t.topic.replaceAll('"', '""')}"`,
      t.date,
      confidenceLabel(t.confidence),
      t.done ? "Yes" : "No",
    ]);
  });
  downloadFile("study_planner_topics.csv", rows.map((r) => r.join(",")).join("\n"), "text/csv");
});

exportJsonBtn.addEventListener("click", () => {
  const payload = {
    university: uniInput.value.trim() || "Moi University",
    sessionsCompleted,
    lastSessionAt,
    topics,
    exportedAt: new Date().toISOString(),
  };
  downloadFile("study_planner_backup.json", JSON.stringify(payload, null, 2), "application/json");
});

importJsonInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      if (Array.isArray(data.topics)) {
        topics = data.topics;
        saveTopics();
      }
      if (typeof data.sessionsCompleted === "number") {
        sessionsCompleted = data.sessionsCompleted;
        localStorage.setItem(SESSIONS_KEY, String(sessionsCompleted));
      }
      if (typeof data.lastSessionAt === "string") {
        lastSessionAt = data.lastSessionAt;
        localStorage.setItem(LAST_SESSION_KEY, lastSessionAt);
      }
      renderSessions();
      if (typeof data.university === "string" && data.university.trim()) {
        uniInput.value = data.university;
        applyUniversityName(data.university);
      }
      renderTopics();
      alert("Backup restored successfully.");
    } catch {
      alert("Invalid backup JSON file.");
    }
    importJsonInput.value = "";
  };
  reader.readAsText(file);
});

initTheme();
initUniversity();
renderTimer();
renderSessions();
renderTopics();