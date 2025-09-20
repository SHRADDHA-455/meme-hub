// generate_memes.js
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const OUT = path.join(__dirname, 'memes.json');

const tagsPool = [
  'tech', 'programming', 'devops', 'backend', 'frontend', '2025', 'genz', 'freshers', 'experience',
  'interview', 'tcs', 'cs', 'bug', 'debug', 'agile', 'workfromhome', 'remote', 'office', 'meme'
];

const sampleVid = 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4';

const items = [];
for (let i = 1; i <= 250; i++) {
  const type = (i % 15 === 0) ? 'video' : 'image'; // every 15th is a video
  const id = nanoid(10);
  const title = [
    `When the PR finally passes (freshers in 2025) #${i}`,
    `Senior: "it works on my machine" — Freshers: #${i}`,
    `TCS NQT vibes 2025 #${i}`,
    `Gen Z coding mood #${i}`,
    `When deadlines meet caffeine #${i}`
  ][i % 5];
  const url = type === 'image' ? `https://picsum.photos/seed/meme${i}/800/520` : sampleVid;
  const tags = [
    tagsPool[i % tagsPool.length],
    (i % 3 === 0) ? 'freshers' : 'experience',
    '2025'
  ];
  items.push({
    id,
    title,
    type,
    url,
    tags,
    author: (i % 2 === 0) ? 'MemeBot' : 'Community',
    created_at: new Date(Date.now() - i * 3600 * 1000).toISOString()
  });
}

fs.writeFileSync(OUT, JSON.stringify(items, null, 2), 'utf8');
console.log('Generated', items.length, 'memes to', OUT);
