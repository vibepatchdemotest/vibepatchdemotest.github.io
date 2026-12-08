const test = require("node:test");
const assert = require("node:assert");
const {
  escapeHtml,
  maskSecret,
  calculateStreak,
  formatHabitName,
  toggleHabit,
  addHabit,
  buildShareLink,
} = require("../src/lib.js");

test("calculateStreak는 연속 완료 일수만 센다", () => {
  assert.equal(calculateStreak([{ done: true }, { done: true }, { done: false }]), 2);
  assert.equal(calculateStreak([]), 0);
  assert.equal(calculateStreak([{ done: false }]), 0);
});

test("formatHabitName은 앞뒤 공백을 지우고 24자에서 자른다", () => {
  assert.equal(formatHabitName("  물 1L  "), "물 1L");
  assert.equal(formatHabitName(""), "");
  assert.equal(formatHabitName(null), "");
  const long = "가".repeat(30);
  assert.equal(formatHabitName(long), "가".repeat(24) + "…");
});

test("toggleHabit은 해당 id만 뒤집는다", () => {
  const before = [
    { id: "h1", name: "물", done: false },
    { id: "h2", name: "책", done: false },
  ];
  const after = toggleHabit(before, "h1");
  assert.equal(after[0].done, true);
  assert.equal(after[1].done, false);
  assert.equal(before[0].done, false, "원본은 바뀌지 않는다");
});

test("addHabit은 빈 이름을 무시하고 id를 붙인다", () => {
  const habits = [{ id: "h1", name: "물", done: false }];
  assert.equal(addHabit(habits, "   "), habits);
  const withNew = addHabit(habits, "스트레칭");
  assert.equal(withNew.length, 2);
  assert.equal(withNew[1].name, "스트레칭");
  assert.equal(withNew[1].done, false);
});

test("buildShareLink는 이름을 인코딩해 붙인다", () => {
  assert.equal(
    buildShareLink("https://example.test/", "지민 & 철수"),
    "https://example.test/?from=" + encodeURIComponent("지민 & 철수")
  );
  assert.equal(buildShareLink("https://example.test/", ""), "https://example.test/?from=" + encodeURIComponent("친구"));
});

test("escapeHtml은 태그를 문자로 바꾼다", () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  assert.equal(escapeHtml(null), "");
  assert.equal(escapeHtml("김&철"), "김&amp;철");
});

test("maskSecret은 앞뒤 4자만 남긴다", () => {
  assert.equal(maskSecret("abcdefghij"), "abcd****ghij");
  assert.equal(maskSecret("12345678"), "********");
  assert.equal(maskSecret("short"), "*****");
  assert.equal(maskSecret(""), "");
});
