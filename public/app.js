// public/app.js
const API = '/api/memes';
let page = 1, limit = 18, total = 0;
const listEl = document.getElementById('list');
const searchEl = document.getElementById('search');
const filterTypeEl = document.getElementById('filterType');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const pageInfo = document.getElementById('pageInfo');
const tagsContainer = document.getElementById('tagsContainer');

const viewModal = document.getElementById('viewModal');
const viewArea = document.getElementById('viewArea');
const closeView = document.getElementById('closeView');
const overlayBtn = document.getElementById('overlayBtn');
const editBtn = document.getElementById('editBtn');
const deleteBtn = document.getElementById('deleteBtn');
const copyLinkBtn = document.getElementById('copyLinkBtn');

const editModal = document.getElementById('editModal');
const newMemeBtn = document.getElementById('newMemeBtn');
const closeEdit = document.getElementById('closeEdit');
const memeForm = document.getElementById('memeForm');
const editTitle = document.getElementById('editTitle');
const cancelEdit = document.getElementById('cancelEdit');

let currentView = null;
let currentEditId = null;
let tagsCount = {};

async function fetchMemes() {
  const q = encodeURIComponent(searchEl.value.trim());
  const type = filterTypeEl.value;
  const res = await fetch(`${API}?q=${q}&type=${type}&page=${page}&limit=${limit}`);
  const json = await res.json();
  total = json.total;
  renderList(json.data);
  pageInfo.textContent = `Page ${page} • ${total} memes`;
  renderTags();
}

function renderList(items) {
  listEl.innerHTML = '';
  for (const m of items) {
    const card = document.createElement('div');
    card.className = 'card';
    const media = m.type === 'video' ?
      `<video src="${m.url}" controls preload="metadata"></video>` :
      `<img src="${m.url}" alt="${escapeHtml(m.title)}" loading="lazy" />`;
    card.innerHTML = `
      ${media}
      <h4>${escapeHtml(m.title)}</h4>
      <div class="meta">by ${escapeHtml(m.author||'Anon')} • ${new Date(m.created_at).toLocaleString()}</div>
      <div class="tags">${(m.tags||[]).map(t=>`<span data-tag="${t}">${t}</span>`).join(' ')}</div>
    `;
    card.querySelector('img,video').addEventListener('click', () => openView(m));
    card.querySelectorAll('.tags span').forEach(el => {
      el.addEventListener('click', (e) => {
        const tag = e.target.dataset.tag;
        searchEl.value = tag;
        page = 1;
        fetchMemes();
      });
    });
    listEl.appendChild(card);

    // count tags for sidebar
    (m.tags||[]).forEach(t => tagsCount[t] = (tagsCount[t] || 0) + 1);
  }
}

function renderTags() {
  tagsContainer.innerHTML = Object.keys(tagsCount)
    .sort((a,b) => tagsCount[b]-tagsCount[a])
    .slice(0, 18)
    .map(t => `<button data-tag="${t}">${t} (${tagsCount[t]})</button>`).join(' ');
  tagsContainer.querySelectorAll('button').forEach(b=>{
    b.addEventListener('click', (e)=>{
      searchEl.value = e.target.dataset.tag; page =1; fetchMemes();
    });
  });
}

function escapeHtml(s=''){ return s.replaceAll && s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') || s; }

function openView(m) {
  currentView = m;
  viewArea.innerHTML = '';
  if (m.type === 'video') {
    viewArea.innerHTML = `<video src="${m.url}" controls style="width:100%;max-height:60vh"></video>`;
  } else {
    const img = document.createElement('img');
    img.src = m.url;
    img.style.maxWidth = '100%';
    img.style.borderRadius = '8px';
    viewArea.appendChild(img);
  }
  viewModal.classList.remove('hidden');
}

closeView.addEventListener('click', ()=> viewModal.classList.add('hidden'));
document.getElementById('closeView').addEventListener('click', ()=> viewModal.classList.add('hidden'));

overlayBtn.addEventListener('click', () => {
  if (!currentView || currentView.type !== 'image') return alert('Overlay works on images only');
  // simple text overlay tool:
  const txt = prompt('Enter overlay text (short):', 'When you fix a bug at 2AM');
  if (!txt) return;
  // create canvas, draw image and text, offer download or update on server as new meme (via dataURL)
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img,0,0);
    ctx.font = `${Math.floor(canvas.width/16)}px sans-serif`;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    const padding = 20;
    const textWidth = ctx.measureText(txt).width;
    ctx.fillRect(padding/2, canvas.height - 80, textWidth + padding, 60);
    ctx.fillStyle = '#fff';
    ctx.fillText(txt, padding, canvas.height - 30);
    // convert to data URL and offer to save as new meme
    const dataURL = canvas.toDataURL('image/jpeg', 0.9);
    if (confirm('Save this overlay as a NEW meme on server?')) {
      const res = await fetch(API, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          title: currentView.title + ' (overlay)',
          type: 'image',
          url: dataURL,
          tags: [...(currentView.tags||[]), 'overlay']
        })
      });
      if (res.ok) { alert('Saved overlay as new meme!'); page=1; fetchMemes(); viewModal.classList.add('hidden'); }
      else alert('Save failed');
    } else {
      // open the image in a new tab
      const w = window.open('');
      w.document.write(`<img src="${dataURL}" style="max-width:100%;">`);
    }
  };
  img.onerror = ()=>alert('Unable to load image (CORS or invalid URL).');
  img.src = currentView.url;
});

editBtn.addEventListener('click', () => {
  if (!currentView) return;
  currentEditId = currentView.id;
  editTitle.textContent = 'Edit Meme';
  editModal.classList.remove('hidden');
  const f = memeForm;
  f.title.value = currentView.title || '';
  f.url.value = currentView.url || '';
  f.type.value = currentView.type || 'image';
  f.tags.value = (currentView.tags || []).join(', ');
  f.author.value = currentView.author || '';
});

deleteBtn.addEventListener('click', async () => {
  if (!currentView) return;
  if (!confirm('Delete this meme?')) return;
  const res = await fetch(API + '/' + currentView.id, {method:'DELETE'});
  if (res.ok) { alert('Deleted'); viewModal.classList.add('hidden'); fetchMemes(); }
  else alert('Delete failed');
});

copyLinkBtn.addEventListener('click', () => {
  if (!currentView) return;
  const url = location.origin + '/#meme-' + currentView.id;
  navigator.clipboard.writeText(url).then(()=>alert('Copied link to clipboard'));
});

newMemeBtn.addEventListener('click', () => {
  currentEditId = null;
  editTitle.textContent = 'Add Meme';
  memeForm.reset();
  editModal.classList.remove('hidden');
});

closeEdit.addEventListener('click', ()=> editModal.classList.add('hidden'));
cancelEdit.addEventListener('click', ()=> editModal.classList.add('hidden'));

memeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(memeForm);
  const payload = {
    title: fd.get('title'),
    type: fd.get('type'),
    url: fd.get('url'),
    tags: (fd.get('tags') || '').split(',').map(t=>t.trim()).filter(Boolean),
    author: fd.get('author') || 'Anon'
  };
  if (currentEditId) {
    const res = await fetch(API + '/' + currentEditId, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
    if (res.ok) { alert('Saved'); editModal.classList.add('hidden'); fetchMemes(); }
    else alert('Save failed');
  } else {
    const res = await fetch(API, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
    if (res.ok) { alert('Added'); editModal.classList.add('hidden'); page=1; fetchMemes(); }
    else alert('Add failed');
  }
});

prevBtn.addEventListener('click', ()=> { if (page>1) { page--; fetchMemes(); }});
nextBtn.addEventListener('click', ()=> { page++; fetchMemes(); });

searchEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { page = 1; tagsCount = {}; fetchMemes(); }});
filterTypeEl.addEventListener('change', ()=> { page=1; fetchMemes(); });

async function init() {
  tagsCount = {};
  await fetchMemes();
}
init();
