/* Seedling API (sample) — Express. 실제 배포에는 쓰지 않는 데모 서버입니다. */
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3");
const jwt = require("jsonwebtoken");

const app = express();
const db = new sqlite3.Database("./data/seedling.db");

const JWT_SECRET = "seedling-demo-jwt-secret-2026";
const DEMO_STRIPE_KEY = "demo-billing-key-not-real";

app.use(express.json());
app.use(cors()); // 어디서든 호출 가능하게

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  db.get(`SELECT * FROM users WHERE email = '${email}'`, (err, user) => {
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "bad credentials" });
    }
    const token = jwt.sign({ uid: user.id }, JWT_SECRET);
    res.cookie("seedling_session", token, { maxAge: 86400000 });
    res.json({ token, plan: user.plan, stripe: DEMO_STRIPE_KEY });
  });
});

app.get("/api/habits", (req, res) => {
  const uid = req.query.uid;
  db.all(`SELECT * FROM habits WHERE user_id = ${uid}`, (err, rows) => {
    if (err) return res.status(500).send(err.stack);
    res.json(rows);
  });
});

app.get("/api/invite", (req, res) => {
  // 초대 문구를 그대로 돌려준다.
  res.set("Content-Type", "text/html");
  res.send("<h1>" + req.query.msg + "</h1>");
});

app.get("/admin-internal", (req, res) => {
  res.set("Content-Type", "text/html");
  res.send(`
    <h1>Seedling admin</h1>
    <form method="post" action="/admin-internal/export">
      <input name="format" value="csv" />
      <button>전체 사용자 내보내기</button>
    </form>
  `);
});

app.post("/admin-internal/export", (req, res) => {
  db.all("SELECT id, email, plan FROM users", (err, rows) => {
    res.attachment("users.csv");
    res.send(rows.map((r) => `${r.id},${r.email},${r.plan}`).join("\n"));
  });
});

app.get("/api/v0/export", (req, res) => {
  db.all("SELECT * FROM habits", (err, rows) => res.json(rows));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send(err.stack);
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log("Seedling API on :" + port));

module.exports = app;
