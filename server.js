/**
 * Jal Rakshana - Local HTTP & REST API Server
 * Water Conservation & Management System Demonstration Server
 * Zero external dependencies - uses Node.js standard library (http, fs, path, url)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = __dirname;
const DATA_DIR = path.join(__dirname, 'data');
const LOG_FILE = path.join(DATA_DIR, 'activity_logs.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure default logs file exists
if (!fs.existsSync(LOG_FILE)) {
  const initialData = {
    householdId: "ESP-449",
    totalWaterSaved: 3850,
    totalWaterUsed: 410,
    dailyQuota: 500,
    efficiencyScore: 82,
    logs: [
      { id: 1, date: "Today, 08:30 AM", action: "Fixed bathroom tap drip", category: "Leak Repair", saved: 30, type: "save" },
      { id: 2, date: "Today, 10:15 AM", action: "Reused RO reject water for plant watering", category: "Recycling", saved: 25, type: "save" },
      { id: 3, date: "Yesterday, 06:40 PM", action: "Bucket wash for sedan car instead of hose", category: "Outdoor", saved: 110, type: "save" },
      { id: 4, date: "Yesterday, 08:00 AM", action: "Installed 6 L/min tap aerators in kitchen", category: "Hardware", saved: 40, type: "save" }
    ]
  };
  fs.writeFileSync(LOG_FILE, JSON.stringify(initialData, null, 2));
}

// MIME types dictionary
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  let pathname = parsedUrl.pathname;

  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API Endpoints
  if (pathname.startsWith('/api/')) {
    handleApi(req, res, pathname);
    return;
  }

  // Static File Serving
  if (pathname === '/') {
    pathname = '/index.html';
  }

  // Prevent directory traversal
  const safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>404 Not Found</h1><p>The file <code>${pathname}</code> was not found on this Jal Rakshana server.</p>`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

function handleApi(req, res, pathname) {
  if (pathname === '/api/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ONLINE',
      system: 'Jal Rakshana - Water Conservation & Management System',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      iotTelemetry: {
        nodeId: 'ESP-449',
        inletSensor: 'Active (YF-S201)',
        valveState: 'Closed',
        tankLevelPct: 76
      }
    }));
    return;
  }

  if (pathname === '/api/data' && req.method === 'GET') {
    fs.readFile(LOG_FILE, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to read data file' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    });
    return;
  }

  if (pathname === '/api/log' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const newEntry = JSON.parse(body);
        fs.readFile(LOG_FILE, 'utf8', (err, fileData) => {
          let current = { logs: [] };
          if (!err) {
            try { current = JSON.parse(fileData); } catch (e) {}
          }
          newEntry.id = Date.now();
          newEntry.date = new Date().toLocaleString();
          current.logs.unshift(newEntry);
          if (newEntry.saved) {
            current.totalWaterSaved = (current.totalWaterSaved || 0) + parseInt(newEntry.saved, 10);
          }

          fs.writeFile(LOG_FILE, JSON.stringify(current, null, 2), (err) => {
            if (err) {
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Failed to save log' }));
              return;
            }
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, entry: newEntry }));
          });
        });
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Unknown API endpoint' }));
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(` Jal Rakshana - Water Conservation & Management System`);
  console.log(` College CSE Project Server`);
  console.log(` Running at: http://localhost:${PORT}`);
  console.log(` Press Ctrl+C to terminate`);
  console.log(`=======================================================`);
});
