import http from 'http';
import fs from 'fs';

const PORT = 3001;

const server = http.createServer((req, res) => {
  // Allow cross-origin requests from your frontend
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/dump') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const cleanJson = JSON.parse(body);
        fs.writeFileSync('submissions_history.json', JSON.stringify(cleanJson, null, 2));
        console.log('✅ Success! Extracted local storage to submissions_history.json');
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'success' }));
        
        // Gracefully shut down this script after a successful write
        process.exit(0);
      } catch (e) {
        res.writeHead(400);
        res.end('Invalid JSON');
      }
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`📡 Listening for submission history on port ${PORT}...`);
  console.log('👉 Go to your browser application tab and hit the "Dump to File" button.');
});