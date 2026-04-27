const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 8080);
const HOST = "0.0.0.0";
const ROOT = __dirname;

function readSettings() {
  const settingsPath = path.join(ROOT, "settings.js");
  const source = fs.readFileSync(settingsPath, "utf8");
  const match = source.match(/sourceAppsScriptUrl:\s*"([^"]+)"/);
  return {
    dataUrl: match ? match[1] : ""
  };
}

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".js")) return "application/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".json")) return "application/json; charset=utf-8";
  if (filePath.endsWith(".csv")) return "text/csv; charset=utf-8";
  return "text/plain; charset=utf-8";
}

async function handleApiData(res) {
  try {
    const { dataUrl } = readSettings();
    if (!dataUrl || dataUrl.includes("PASTE_")) {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: "dataUrl is not configured in settings.js" }));
      return;
    }

    const response = await fetch(dataUrl, {
      method: "GET",
      headers: { Accept: "application/json" }
    });
    const text = await response.text();

    if (!response.ok) {
      res.writeHead(response.status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(
        JSON.stringify({
          ok: false,
          error: `Upstream error HTTP ${response.status}`,
          body: text
        })
      );
      return;
    }

    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(text);
  } catch (error) {
    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: false, error: error.message }));
  }
}

function serveFile(filePath, res) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": contentType(filePath) });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  if (requestUrl.pathname === "/api/data") {
    handleApiData(res);
    return;
  }

  const normalizedPath = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
  const safePath = path.normalize(normalizedPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(ROOT, safePath);
  serveFile(filePath, res);
});

server.listen(PORT, HOST, () => {
  console.log(`Server started on all interfaces: http://localhost:${PORT}`);
  console.log("For local phone access use your PC local IP, e.g. http://192.168.1.100:8080");
});
