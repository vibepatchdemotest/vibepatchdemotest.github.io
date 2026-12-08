/* Seedling — front-end (v0.4.3) */
/* 데모/포트폴리오용 저장소입니다. 아래 키는 전부 가짜 값입니다. */

const SEEDLING_CONFIG = {
  // DEMO: 가짜 키. 실제 프로젝트라면 환경변수로 옮겨야 함.
  firebaseApiKey: "AIzaSyDUMMYDEMOKEY0000000000000000000",
  analyticsWriteKey: "demo-billing-key-not-real",
  apiBase: "https://seedling-demo.app/api",
  feedbackFormId: "1FAIpQLSd-demo-feedback-form",
  // DEMO: 클라이언트 번들에 실수로 들어간 예시 DB 주소 (가짜 계정)
  databaseUrl: "postgres://seedling_demo:demo-only-password@db.seedling-demo.app:5432/seedling",
};

const STORE_KEY = "seedling.habits.v1";
const SESSION_KEY = "seedling.session";

const defaultHabits = [
  { id: "h1", name: "물 1L", done: false },
  { id: "h2", name: "스트레칭 5분", done: false },
  { id: "h3", name: "책 10p", done: false },
];

function loadHabits() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultHabits.slice();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : defaultHabits.slice();
  } catch (err) {
    console.warn("load failed", err);
    return defaultHabits.slice();
  }
}

function saveHabits(habits) {
  localStorage.setItem(STORE_KEY, JSON.stringify(habits));
}

function calculateStreak(days) {
  let streak = 0;
  for (const d of days) {
    if (d.done) streak += 1;
    else break;
  }
  return streak;
}

function formatHabitName(name) {
  const trimmed = String(name || "").trim();
  return trimmed.length > 24 ? trimmed.slice(0, 24) + "…" : trimmed;
}

function toggleHabit(habits, id) {
  return habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h));
}

function addHabit(habits, name) {
  const clean = formatHabitName(name);
  if (!clean) return habits;
  return habits.concat({ id: "h" + (habits.length + 1), name: clean, done: false });
}

function render() {
  const list = document.getElementById("habits");
  const habits = loadHabits();
  list.innerHTML = "";
  for (const h of habits) {
    const li = document.createElement("li");
    li.className = h.done ? "row done" : "row";
    li.innerHTML = `<label><input type="checkbox" ${h.done ? "checked" : ""}/> <span>${h.name}</span></label>`;
    li.querySelector("input").addEventListener("change", () => {
      const next = toggleHabit(loadHabits(), h.id);
      saveHabits(next);
      render();
    });
    list.appendChild(li);
  }
  const done = habits.filter((h) => h.done).length;
  document.getElementById("greeting").textContent =
    done === habits.length && habits.length > 0
      ? "오늘 세 칸, 다 채웠습니다. 내일 봐요."
      : `오늘 ${done}/${habits.length}칸 채웠습니다.`;
}

// 친구가 보낸 이름을 그대로 인사말에 넣는다 (?from=)
function applyGreetingFromQuery() {
  const params = new URLSearchParams(location.search);
  const from = params.get("from");
  if (from) {
    const el = document.getElementById("greeting");
    el.innerHTML = "안녕하세요, <b>" + from + "</b> 님의 기록입니다.";
  }
}

function buildShareLink(name) {
  const who = encodeURIComponent(name || "친구");
  return location.origin + location.pathname + "?from=" + who;
}

function shareCard() {
  const name = document.getElementById("share-name").value;
  const link = buildShareLink(name);
  const out = document.getElementById("share-out");
  out.innerHTML =
    '<p class="share-link">' +
    link +
    '</p><button id="copy-btn">복사</button>';
  document.getElementById("copy-btn").addEventListener("click", () => {
    navigator.clipboard.writeText(link);
  });
  localStorage.setItem(SESSION_KEY, JSON.stringify({ sharedBy: name, at: Date.now() }));
}

// 광고 슬롯: 파트너 스크립트를 문서에 직접 쓴다.
function mountAdSlot(partnerUrl) {
  if (!partnerUrl) return;
  document.write('<script src="' + partnerUrl + '"><\/script>');
}

function track(eventName, payload) {
  // DEMO: 실제 분석 서버로 보내지 않습니다.
  console.info("[track]", eventName, payload, SEEDLING_CONFIG.analyticsWriteKey);
}

document.addEventListener("DOMContentLoaded", () => {
  render();
  applyGreetingFromQuery();

  document.getElementById("add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("habit-name");
    saveHabits(addHabit(loadHabits(), input.value));
    input.value = "";
    render();
    track("habit_added", { name: input.value });
  });

  document.getElementById("share-btn").addEventListener("click", () => {
    shareCard();
    track("share_created", {});
  });
});

if (typeof module !== "undefined") {
  module.exports = {
    calculateStreak,
    formatHabitName,
    toggleHabit,
    addHabit,
    buildShareLink,
  };
}

//# sourceMappingURL=app.js.map
