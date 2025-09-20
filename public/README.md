# MemeHub — Interactive Tech Meme Single-Page App

MemeHub is a small single-page website for browsing, adding, editing, deleting and searching tech memes (image/video/text-overlay). Built to be shareable on GitHub and demo-ready for interviews or project portfolios.

## Features
- Single-page responsive UI (SPA)
- Search by title/tags, filter by type (image/video)
- CRUD operations (Create, Read, Update, Delete)
- Pagination
- Tag sidebar and quick filters
- View modal with ability to add overlay text to images (client-side canvas)
- Save overlays as new memes
- Data stored in a JSON file (`memes.json`) for simplicity
- Generator script to create **250** sample memes

## Tech stack (basic languages)
- Frontend: HTML, CSS, JavaScript (vanilla)
- Backend: Node.js + Express (simple REST API)
- Data storage: JSON file (`memes.json`) — easy to use for demo / GitHub
- Libraries: `express`, `body-parser`, `cors`, `nanoid` (to create IDs)

## Quick setup (VS Code)
1. Clone the repo:
   ```bash
   git clone <your-repo-url>
   cd meme-hub
