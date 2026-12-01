const http = require("http");
const fs = require("fs");
const path = require("path");
const createBoard = require("./tasks");

const PORT = process.env.PORT || 3000;
const board = createBoard(); // kept in memory: resets when the server restarts

function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 10000) req.destroy();
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}") || {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const match = pathname.match(/^\/api\/tasks\/(\d+)$/);

  try {
    if (req.method === "GET" && pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(fs.readFileSync(path.join(__dirname, "public", "index.html")));
    } else if (req.method === "GET" && pathname === "/health") {
      send(res, 200, { status: "ok" });
    } else if (req.method === "GET" && pathname === "/api/tasks") {
      send(res, 200, board.list());
    } else if (req.method === "POST" && pathname === "/api/tasks") {
      const { title, priority } = await readBody(req);
      send(res, 201, board.add(title, priority));
    } else if (req.method === "PATCH" && match) {
      const { status } = await readBody(req);
      send(res, 200, board.move(Number(match[1]), status));
    } else if (req.method === "DELETE" && match) {
      board.remove(Number(match[1]));
      send(res, 200, { deleted: true });
    } else {
      send(res, 404, { error: "Not found" });
    }
  } catch (err) {
    send(res, 400, { error: err.message });
  }
});

server.listen(PORT, () => console.log(`TaskFlow running at http://localhost:${PORT}`));
