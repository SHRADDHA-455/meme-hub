// server.js
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { nanoid } = require('nanoid');

const DATA_FILE = path.join(__dirname, 'memes.json');

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// List with search, tag, type, pagination
app.get('/api/memes', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const tag = (req.query.tag || '').toLowerCase();
  const type = (req.query.type || '').toLowerCase();
  const page = parseInt(req.query.page || '1', 10);
  const limit = Math.min(parseInt(req.query.limit || '20', 10), 100);
  let data = readData();

  if (q) {
    data = data.filter(m => (m.title + ' ' + (m.tags || []).join(' ')).toLowerCase().includes(q));
  }
  if (tag) {
    data = data.filter(m => (m.tags || []).map(t => t.toLowerCase()).includes(tag));
  }
  if (type) {
    data = data.filter(m => m.type && m.type.toLowerCase() === type);
  }

  const total = data.length;
  const start = (page - 1) * limit;
  const paged = data.slice(start, start + limit);
  res.json({ data: paged, total, page, limit });
});

// Get single
app.get('/api/memes/:id', (req, res) => {
  const data = readData();
  const m = data.find(x => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  res.json(m);
});

// Create
app.post('/api/memes', (req, res) => {
  const data = readData();
  const { title, type='image', url='', tags=[] , author='Anon'} = req.body;
  const newMeme = {
    id: nanoid(10),
    title: title || 'Untitled meme',
    type: type,
    url: url,
    tags: Array.isArray(tags) ? tags : [],
    author,
    created_at: new Date().toISOString()
  };
  data.unshift(newMeme);
  writeData(data);
  res.json(newMeme);
});

// Update
app.put('/api/memes/:id', (req, res) => {
  const data = readData();
  const idx = data.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const m = data[idx];
  const { title, type, url, tags, author } = req.body;
  m.title = title ?? m.title;
  m.type = type ?? m.type;
  m.url = url ?? m.url;
  m.tags = tags ?? m.tags;
  m.author = author ?? m.author;
  writeData(data);
  res.json(m);
});

// Delete
app.delete('/api/memes/:id', (req, res) => {
  let data = readData();
  const idx = data.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const removed = data.splice(idx, 1)[0];
  writeData(data);
  res.json({ success: true, removed });
});

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Meme Hub running on http://localhost:${PORT}`));
