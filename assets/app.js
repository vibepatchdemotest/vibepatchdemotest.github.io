/* Seedling — front-end (v0.5.0) */
/* 비밀값은 이 파일에 두지 않습니다. 서버 환경변수에서만 읽습니다 (server/index.js). */

const SEEDLING_CONFIG = {
  // 공개되어도 되는 값만 남깁니다. API 키·DB 주소·분석 쓰기 키는 서버 쪽으로 옮겼습니다.
  apiBase: "https://seedling-demo.app/api",
  analyticsEnabled: false,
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
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultHabits.slice();
    // 저장된 값도 신뢰하지 않고 문자열로 정규화합니다.
    return parsed
      .filter((h) => h && typeof h.id === "string")
      .map((h) => ({ id: h.id, name: formatHabitName(h.name), done: Boolean(h.done) }));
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
  list.replaceChildren();
  for (const h of habits) {
    const li = document.createElement("li");
    li.className = h.done ? "row done" : "row";

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = h.done;
    const text = document.createElement("span");
    // 사용자가 넣은 이름은 항상 텍스트로만 넣습니다 (HTML 해석 없음).
    text.textContent = h.name;

    checkbox.addEventListener("change", () => {
      saveHabits(toggleHabit(loadHabits(), h.id));
      render();
    });

    label.append(checkbox, document.createTextNode(" "), text);
    li.appendChild(label);
    list.appendChild(li);
  }
  const done = habits.filter((h) => h.done).length;
  document.getElementById("greeting").textContent =
    done === habits.length && habits.length > 0
      ? "오늘 세 칸, 다 채웠습니다. 내일 봐요."
      : `오늘 ${done}/${habits.length}칸 채웠습니다.`;
}

// 친구가 보낸 이름은 textContent로만 넣습니다 (?from=)
function applyGreetingFromQuery() {
  const params = new URLSearchParams(location.search);
  const from = formatHabitName(params.get("from"));
  if (!from) return;
  const el = document.getElementById("greeting");
  el.replaceChildren();
  el.append("안녕하세요, ");
  const strong = document.createElement("b");
  strong.textContent = from;
  el.append(strong, " 님의 기록입니다.");
}

function buildShareLink(name) {
  const who = encodeURIComponent(formatHabitName(name) || "친구");
  return location.origin + location.pathname + "?from=" + who;
}

function shareCard() {
  const name = document.getElementById("share-name").value;
  const link = buildShareLink(name);
  const out = document.getElementById("share-out");
  out.replaceChildren();

  const p = document.createElement("p");
  p.className = "share-link";
  p.textContent = link;

  const copy = document.createElement("button");
  copy.type = "button";
  copy.textContent = "복사";
  copy.addEventListener("click", () => {
    navigator.clipboard.writeText(link);
  });

  out.append(p, copy);
  // 공유한 사람 이름만 남깁니다. 토큰·세션 값은 저장하지 않습니다.
  localStorage.setItem(SESSION_KEY, JSON.stringify({ sharedBy: formatHabitName(name), at: Date.now() }));
}

// 광고 슬롯: 스크립트 URL은 허용 목록(https + 우리 도메인)만 DOM으로 추가합니다.
const AD_HOSTS = ["ads.seedling-demo.app"];

function mountAdSlot(partnerUrl) {
  if (!partnerUrl) return;
  let url;
  try {
    url = new URL(partnerUrl, location.href);
  } catch {
    return;
  }
  if (url.protocol !== "https:" || !AD_HOSTS.includes(url.hostname)) {
    console.warn("ad slot blocked", url.hostname);
    return;
  }
  const script = document.createElement("script");
  script.src = url.toString();
  script.async = true;
  document.body.appendChild(script);
}

function track(eventName, payload) {
  // 분석 쓰기 키는 서버가 붙입니다. 브라우저에는 이벤트 이름만 남깁니다.
  if (!SEEDLING_CONFIG.analyticsEnabled) return;
  console.info("[track]", eventName, payload);
}

document.addEventListener("DOMContentLoaded", () => {
  render();
  applyGreetingFromQuery();

  document.getElementById("add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("habit-name");
    const name = input.value;
    saveHabits(addHabit(loadHabits(), name));
    input.value = "";
    render();
    track("habit_added", { length: name.length });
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
