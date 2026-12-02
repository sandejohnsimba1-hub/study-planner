const TOPICS_KEY = "study_planner_topics_v2";
const UNI_KEY = "study_planner_university_v1";
const SESSIONS_KEY = "study_planner_sessions_v1";

let topics = JSON.parse(localStorage.getItem(TOPICS_KEY)) || [];
let sessionsCompleted = Number(localStorage.getItem(SESSIONS_KEY)) || 0;
let defaultSeconds = 25 * 60;
let remainingSeconds = defaultSeconds;
let timerInterval = null;

const uniInput = document.getElementById("uniInput");
const uniBadge = document.getElementById("uniBadge");
const footerUni = document.getElementById("footerUni");

const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const chips = document.querySelectorAll(".chip");

const topicForm = document.getElementById("topicForm");
const unitInput = document.getElementById("unitInput");
const topicInput = document.getElementById("topicInput");
const dateInput = document.getElementById("dateInput");
const confidenceInput = document.getElementById("confidenceInput");

const unitFilter = document.getElementById("unitFilter");
const topicList = document.getElementById("topicList");
const statsText = document.getElementById("statsText");
const progressBar = document.getElementById("progressBar");
const sessionsCount = document.getElementById("sessionsCount");
const sortBtn = document.getElementById("sortBtn");
const clearDoneBtn = document.getElementById("clearDoneBtn");

function initUniversity() {
  const savedUni = localStorage.getItem(UNI_KEY) || "Moi University";
  uniInput.value = savedUni;
  applyUniversityName(savedUni);
}

function applyUniversityName(name) {
  const clean = name.trim() || "Moi University";
  uniBadge.textContent = clean;
  footerUni.innerHTML = `<strong>Institution:</strong> ${clean}`;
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
}

function startTimer() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      renderTimer();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      sessionsCompleted += 1;
      localStorage.setItem(SESSIONS_KEY, String(sessionsCompleted));
      renderSessions();
      alert("Focus block complete! Take a short break.");
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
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

function confidenceBadge(level) {
  if (level === 1) return `<span class="badge low">Low Confidence</span>`;
  if (level === 2) return `<span class="badge med">Medium Confidence</span>`;
  return `<span class="badge high">High Confidence</span>`;
}

function refreshUnitFilter() {
  const current = unitFilter.value;
  const units = [...new Set(topics.map((t) => t.unit))].sort();
  unitFilter.innerHTML = `<option value="ALL">All Units</option>`;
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
  statsText.textContent = `${total} topics total • ${completed} completed (${pct}%)`;
}

function renderTopics() {
  refreshUnitFilter();
  renderSummary();
  topicList.innerHTML = "";

  const selectedUnit = unitFilter.value;
  const visibleTopics =
    selectedUnit === "ALL"
      ? topics
      : topics.filter((t) => t.unit === selectedUnit);

  if (visibleTopics.length === 0) {
    topicList.innerHTML = `<li class="topic-item"><span>No revision topics match this view. Add one above.</span></li>`;
    return;
  }

  visibleTopics.forEach((item) => {
    const li = document.createElement("li");
    li.className = `topic-item${item.done ? " done" : ""}`;
    li.innerHTML = `
      <div class="topic-meta">
        <strong>${item.unit}</strong>
        <span>${item.topic}</span>
        ${confidenceBadge(item.confidence)}
        <span class="badge">Due: ${item.date}</span>
      </div>
      <div class="topic-actions">
        <button class="btn small" type="button" data-action="toggle" data-id="${item.id}">
          ${item.done ? "Undo" : "Done"}
        </button>
        <button class="btn small danger" type="button" data-action="delete" data-id="${item.id}">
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
    unit: unitInput.value.trim().toUpperCase(),
    topic: topicInput.value.trim(),
    date: dateInput.value,
    confidence: Number(confidenceInput.value),
    done: false,
  };
  topics.unshift(newTopic);
  saveTopics();
  renderTopics();
  topicInput.value = "";
});

unitFilter.addEventListener("change", renderTopics);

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

initUniversity();
renderTimer();
renderSessions();
renderTopics();