/* ============================================================
   AAYUSH GRAPHICS - BACKEND API SERVER
   Koi external package (npm install) ki zarurat nahi hai.
   Sirf Node.js chahiye. Chalane ke liye: node server.js
   ============================================================ */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "db.json");

/* Password jisse admin panel data save kar sakta hai.
   Isko change karne ke liye environment variable ADMIN_PASSWORD set karo,
   ya seedha neeche wali line edit kar do. */
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

/* ---------- Helpers ---------- */
function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (e) {
    console.error("DB read error:", e.message);
    return null;
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
}

function sendJSON(res, statusCode, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
    /* CORS - website aur admin panel kisi bhi domain se is API ko call kar sakein */
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      // 15MB safety limit (image uploads base64 ho sakte hain)
      if (size > 15 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

/* ---------- Server ---------- */
const server = http.createServer(async (req, res) => {
  const url = req.url.split("?")[0];

  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  // Health check - deploy hua ya nahi test karne ke liye
  if (url === "/api/health" && req.method === "GET") {
    sendJSON(res, 200, { ok: true, message: "Backend chal raha hai ✅" });
    return;
  }

  // Public website + admin panel dono yahan se data fetch karte hain
  if (url === "/api/data" && req.method === "GET") {
    const data = readDB();
    if (!data) return sendJSON(res, 500, { ok: false, error: "Could not read data" });
    return sendJSON(res, 200, { ok: true, data });
  }

  // Admin panel login check
  if (url === "/api/login" && req.method === "POST") {
    try {
      const body = await readBody(req);
      if (body.password === ADMIN_PASSWORD) {
        return sendJSON(res, 200, { ok: true });
      }
      return sendJSON(res, 401, { ok: false, error: "Galat password" });
    } catch (e) {
      return sendJSON(res, 400, { ok: false, error: "Bad request" });
    }
  }

  // Admin panel yahan se naya data save karta hai
  if (url === "/api/data" && req.method === "POST") {
    try {
      const body = await readBody(req);
      if (body.password !== ADMIN_PASSWORD) {
        return sendJSON(res, 401, { ok: false, error: "Galat password" });
      }
      if (!body.data || typeof body.data !== "object") {
        return sendJSON(res, 400, { ok: false, error: "data missing" });
      }
      writeDB(body.data);
      return sendJSON(res, 200, { ok: true, message: "Saved" });
    } catch (e) {
      return sendJSON(res, 400, { ok: false, error: e.message });
    }
  }

  sendJSON(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`Backend server chal raha hai: http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
