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

function buildShareLink(base, name) {
  const who = encodeURIComponent(name || "친구");
  return base + "?from=" + who;
}

module.exports = {
  calculateStreak,
  formatHabitName,
  toggleHabit,
  addHabit,
  buildShareLink,
};
