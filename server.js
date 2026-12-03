const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const { Pool } = require("pg");
const path = require("path");

const app = express();
const port = process.env.PORT || 10000;
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("sslmode=require")
        ? { rejectUnauthorized: false }
        : undefined,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    })
  : null;

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "https://images.unsplash.com", "data:"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "data:"],
      upgradeInsecureRequests: []
    }
  }
}));
app.use(compression());
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1h" }));

const enquiryLimiter = rateLimit({
  windowMs: 15 *  60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Trop de demandes. Réessayez dans quelques minutes." }
});

async function ensureTable() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reservation_requests (
      id BIGSERIAL PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      email VARCHAR(160),
      event_type VARCHAR(80) NOT NULL,
      event_date DATE NOT NULL,
      guest_count INTEGER NOT NULL CHECK (guest_count BETWEEN 1 AND 10000),
      message TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

app.get("/api/health", async (_req, res) => {
  try {
    if (!pool) return res.status(503).json({ status: "degraded", database: "not_configured" });
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed:", error.code || "NO_CODE", error.message);
    res.status(503).json({ status: "degraded", database: "unavailable" });
  }
});

app.post("/api/reservations", enquiryLimiter, async (req, res) => {
  if (!pool) return res.status(503).json({ error: "Le formulaire est temporairement indisponible." });

  const { fullName, phone, email = "", eventType, eventDate, guestCount, message = "", website = "" } = req.body || {};
  if (website) return res.status(200).json({ message: "Demande reçue." }); // honeypot
  const guests = Number(guestCount);
  const date = new Date(eventDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (typeof fullName !== "string" || fullName.trim().length < 2 || fullName.length > 120 ||
      typeof phone !== "string" || !/^[+0-9() .-]{7,40}$/.test(phone.trim()) ||
      typeof eventType !== "string" || eventType.trim().length < 2 || eventType.length > 80 ||
      !eventDate || Number.isNaN(date.getTime()) || date.toISOString().slice(0,10) !== eventDate ||
      date < today || !Number.isInteger(guests) || guests < 1 || guests > 10000 ||
      typeof email !== "string" || email.length > 160 ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      typeof message !== "string" || message.length > 2000) {
    return res.status(400).json({ error: "Vérifiez les champs obligatoires et la date de votre événement." });
  }

  try {
    await ensureTable();
    await pool.query(
      `INSERT INTO reservation_requests (full_name, phone, email, event_type, event_date, guest_count, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [fullName.trim(), phone.trim(), email.trim() || null, eventType.trim(), eventDate, guests, message.trim() || null]
    );
    res.status(201).json({ message: "Votre demande a bien été transmise. L'équipe ELIM pourra vous recontacter pour confirmer les disponibilités." });
  } catch (error) {
    console.error("Reservation request error:", error.message);
    res.status(500).json({ error: "Impossible d'envoyer votre demande pour le moment. Réessayez plus tard." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(port, "0.0.0.0", () => console.log(`ELIM website listening on port ${port}`));

process.on("SIGTERM", async () => {
  if (pool) await pool.end();
  process.exit(0);
});