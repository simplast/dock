#!/usr/bin/env node
/**
 * Dock board server.
 *
 * Serves the built web app and persists the board to data/board.json, so the
 * data survives browser cache clears. NOTE: data/ holds plaintext project
 * credentials and is gitignored — it is never committed. The only safety net is
 * the rolling backups in data/backups/ (see MAX_BACKUPS), plus the manual
 * "Export" button in Settings.
 *
 *   node tools/board-server.mjs [--port 5173] [--dev]
 *
 * --dev proxies the UI to the Vite dev server (run `npm run dev` separately);
 * the /api/board endpoints are always handled here.
 */

import { createServer, request as httpRequest } from "node:http";
import {
  mkdir,
  readFile,
  writeFile,
  copyFile,
  readdir,
  unlink,
  stat as statFile,
} from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, "..");
const webRoot = join(projectRoot, "apps", "web");
const distRoot = join(webRoot, "dist");
const dataDir = join(projectRoot, "data");
const boardFile = join(dataDir, "board.json");
const backupDir = join(dataDir, "backups");

const MAX_BACKUPS = 20;
const MAX_BODY_BYTES = 5 * 1024 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function parseArgs(argv) {
  const args = { port: 5173, dev: false, devPort: 5174 };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--port") args.port = Number(argv[++i]);
    else if (argv[i] === "--dev") args.dev = true;
    else if (argv[i] === "--dev-port") args.devPort = Number(argv[++i]);
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));

async function ensureDirs() {
  await mkdir(dataDir, { recursive: true });
  await mkdir(backupDir, { recursive: true });
}

async function rotateBackup() {
  if (!existsSync(boardFile)) return;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await copyFile(boardFile, join(backupDir, `board-${stamp}.json`));

  const files = (await readdir(backupDir))
    .filter((name) => name.startsWith("board-") && name.endsWith(".json"))
    .sort();
  while (files.length > MAX_BACKUPS) {
    const oldest = files.shift();
    if (oldest) await unlink(join(backupDir, oldest)).catch(() => {});
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

async function handleGetBoard(_req, res) {
  try {
    const raw = await readFile(boardFile, "utf8");
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(raw);
  } catch (error) {
    if (error.code === "ENOENT") {
      sendJson(res, 404, { error: "no board file yet" });
      return;
    }
    sendJson(res, 500, { error: "failed to read board" });
  }
}

function readBody(req) {
  return new Promise((resolvePromise, rejectPromise) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        rejectPromise(new Error("payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolvePromise(Buffer.concat(chunks).toString("utf8")));
    req.on("error", rejectPromise);
  });
}

async function handlePutBoard(req, res) {
  let raw;
  try {
    raw = await readBody(req);
  } catch {
    sendJson(res, 413, { error: "payload too large" });
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    sendJson(res, 400, { error: "invalid JSON" });
    return;
  }

  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.cards)) {
    sendJson(res, 400, { error: "board must have a cards array" });
    return;
  }

  try {
    await ensureDirs();
    await rotateBackup();
    await writeFile(boardFile, JSON.stringify(parsed, null, 2), "utf8");
    sendJson(res, 200, { ok: true, path: "data/board.json" });
  } catch {
    sendJson(res, 500, { error: "failed to write board" });
  }
}

/** Proxy a request to the Vite dev server. */
function proxyToDev(req, res, devPort) {
  const proxyReq = httpRequest(
    { host: "127.0.0.1", port: devPort, path: req.url, method: req.method, headers: req.headers },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
      proxyRes.pipe(res);
    }
  );
  proxyReq.on("error", () => {
    res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Vite dev server is not running. Start it with: npm run dev");
  });
  req.pipe(proxyReq);
}

async function serveStatic(req, res, pathname) {
  const target = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const resolved = resolve(distRoot, normalize(target));

  // Block path traversal outside the build output.
  if (!resolved.startsWith(distRoot)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  let filePath = resolved;
  let missing = false;
  try {
    const info = await statFile(resolved);
    if (!info.isFile()) {
      missing = true;
      filePath = join(distRoot, "index.html"); // SPA fallback
    }
  } catch {
    missing = true;
    filePath = join(distRoot, "index.html");
  }

  // Only fall back to the SPA shell for routes, not for missing assets.
  if (missing && extname(resolved)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  try {
    const data = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": MIME[extname(filePath).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": extname(filePath) ? "no-cache" : "no-store",
    });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const pathname = url.pathname;

  if (pathname === "/api/board") {
    if (req.method === "GET") return handleGetBoard(req, res);
    if (req.method === "PUT") return handlePutBoard(req, res);
    // HEAD is the client's liveness probe: "is the file backend available?"
    if (req.method === "HEAD") {
      res.writeHead(200, { "Cache-Control": "no-store" }).end();
      return;
    }
    sendJson(res, 405, { error: "method not allowed" });
    return;
  }

  if (args.dev) return proxyToDev(req, res, args.devPort);

  if (!existsSync(distRoot)) {
    res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<pre>Run `npm run build` first, or start with --dev to proxy to Vite.</pre>");
    return;
  }

  return serveStatic(req, res, pathname);
});

await ensureDirs();

server.listen(args.port, () => {
  const mode = args.dev ? `dev proxy → :${args.devPort}` : "static build";
  console.log(`Dock board server  http://localhost:${args.port}  (${mode})`);
  console.log(`Board file         ${boardFile}`);
});
