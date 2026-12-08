/* Seedling — 공용 로직 (Node 테스트에서도 씁니다) */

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

// HTML 문자열을 조립해야 하는 곳(서버 렌더·메일 템플릿)에서 씁니다.
function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[ch]);
}

// 로그·보고서에 남길 값은 이렇게 가립니다.
function maskSecret(value) {
  const s = String(value || "");
  if (!s) return "";
  if (s.length <= 8) return "*".repeat(s.length);
  return s.slice(0, 4) + "*".repeat(Math.max(4, s.length - 8)) + s.slice(-4);
}

function buildShareLink(base, name) {
  const who = encodeURIComponent(name || "친구");
  return base + "?from=" + who;
}

module.exports = {
  escapeHtml,
  maskSecret,
  calculateStreak,
  formatHabitName,
  toggleHabit,
  addHabit,
  buildShareLink,
};
