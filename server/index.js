/* Seedling API (sample) — Express. 실제 배포에는 쓰지 않는 데모 서버입니다.
 * 비밀값은 전부 환경변수에서 읽습니다. (.env.example 참고)
 */
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3");
const jwt = require("jsonwebtoken");

const app = express();
const db = new sqlite3.Database(process.env.DATABASE_FILE || "./data/seedling.db");

const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
const ALLOWED_ORIGIN = process.env.PUBLIC_ORIGIN || "https://vibepatchdemotest.github.io";

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET(32자 이상)을 환경변수로 설정하세요.");
}

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

// 허용한 출처에만 CORS를 열고, 쿠키(자격 증명)와 함께 쓰지 않습니다.
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || origin === ALLOWED_ORIGIN) return cb(null, true);
      return cb(null, false);
    },
    methods: ["GET", "POST"],
    credentials: false,
  })
);

function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest();
}

function samePassword(input, stored) {
  const a = hashPassword(input);
  const b = Buffer.from(String(stored || ""), "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function requireAdmin(req, res, next) {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!ADMIN_TOKEN || token.length !== ADMIN_TOKEN.length) {
    return res.status(401).json({ error: "unauthorized" });
  }
  if (!crypto.timingSafeEqual(Buffer.from(token), Buffer.from(ADMIN_TOKEN))) {
    return res.status(401).json({ error: "unauthorized" });
  }
  return next();
}

app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "email and password required" });
  }
  db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
    if (err) return res.status(500).json({ error: "server error" });
    if (!user || !samePassword(password, user.password_hash)) {
      return res.status(401).json({ error: "bad credentials" });
    }
    const token = jwt.sign({ uid: user.id }, JWT_SECRET, { expiresIn: "1d" });
    res.cookie("seedling_session", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 86400000,
    });
    res.json({ plan: user.plan });
  });
});

app.get("/api/habits", (req, res) => {
  const uid = Number.parseInt(req.query.uid, 10);
  if (!Number.isInteger(uid)) return res.status(400).json({ error: "uid required" });
  db.all("SELECT id, name, done FROM habits WHERE user_id = ?", [uid], (err, rows) => {
    if (err) return res.status(500).json({ error: "server error" });
    res.json(rows);
  });
});

app.get("/api/invite", (req, res) => {
  // 초대 문구는 HTML로 조립하지 않고 JSON으로만 돌려줍니다.
  res.json({ message: String(req.query.msg || "").slice(0, 200) });
});

app.get("/admin-internal", requireAdmin, (req, res) => {
  res.type("html").send(`
    <h1>Seedling admin</h1>
    <form method="post" action="/admin-internal/export">
      <input name="format" value="csv" />
      <button>전체 사용자 내보내기</button>
    </form>
  `);
});

app.post("/admin-internal/export", requireAdmin, (req, res) => {
  db.all("SELECT id, email, plan FROM users", (err, rows) => {
    if (err) return res.status(500).json({ error: "server error" });
    res.attachment("users.csv");
    res.send(rows.map((r) => `${r.id},${r.email},${r.plan}`).join("\n"));
  });
});

app.get("/api/v0/export", requireAdmin, (req, res) => {
  db.all("SELECT id, name, done FROM habits", (err, rows) => {
    if (err) return res.status(500).json({ error: "server error" });
    res.json(rows);
  });
});

// 스택은 로그로만 남기고 응답에는 싣지 않습니다.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "server error" });
});

const port = process.env.PORT || 3001;
if (require.main === module) {
  app.listen(port, () => console.log("Seedling API on :" + port));
}

module.exports = app;
