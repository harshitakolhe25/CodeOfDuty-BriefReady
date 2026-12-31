# BriefReady

**Don't Assume. Analyse. Clarify. Build.**

We built BriefReady after watching the same problem happen on almost every software project: a client sends a short, messy message like *"build me a modern clothing store with a simple design in two weeks"*, everyone fills in the blanks with guesses, and halfway through the build the scope falls apart.

BriefReady helps teams slow down for two minutes *before* writing code. Paste any raw client message, and it breaks down what the client actually asked for, highlights the vague parts, flags what's completely missing, shows how those gaps affect the rest of the build, and ranks the questions you should ask first.

At the end, you get an editable project brief and a clean, client-ready PDF you can actually send out.

---

## Why it's not just another AI summary

Most chatbots read a vague request and silently invent half the spec for you — picking a payment gateway nobody agreed to, marking standard recommendations as "client requirements", or giving a random "92% confidence" badge.

We designed BriefReady around one simple rule: **every point has to show where it came from.**

- **Word-for-word quote traceability**  
  Click any requirement on the right and its exact phrase lights up inside the client's original message on the left. Before anything reaches the screen, our Express backend double-checks every quote against the actual input. If a decision wasn't mentioned at all, BriefReady simply says **"No supporting evidence found."** instead of making one up.

- **Dependency & ripple-effect view**  
  Missing one choice rarely stays small. Not sure which payment gateway to use? Click that gap to see how it affects checkout APIs, security, testing, and your delivery estimate — with likely impacts clearly labeled as *potential impacts* rather than confirmed facts.

- **Transparent question ranking**  
  Nobody wants to answer 30 scattered questions. BriefReady ranks each question using four clear weights computed on our backend:
  - Scope Impact (**30%**)
  - Technical Dependencies (**30%**) — automatically checked against how many components are linked
  - Implementation Importance (**20%**)
  - Assumption Risk (**20%**)  
  You can open any question to see the exact math behind its score and tick it off as resolved once the client replies.

- **Decision Map**  
  A single view showing Confirmed, Unclear, Missing, blocking chains, a deduplicated Human Review queue, and a transparent Readiness score that measures how complete the brief is (not a guessed success probability).

- **Editable brief + client-ready PDF**  
  Client-confirmed points stay tagged separately from AI-proposed suggestions. You can edit inline, regenerate individual sections, copy Markdown, save/reopen drafts in your browser, and download a formatted 6–7 page PDF (`BriefReady_Final_Project_Brief.pdf`).

---

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, JavaScript, Lucide Icons, jsPDF
- **Backend:** Node.js, Express.js, Helmet, CORS, express-rate-limit
- **AI:** Google Gemini API (`@google/generative-ai`) with structured JSON output (`gemini-3.5-flash-lite`)
- **Storage:** Browser `localStorage` only (no external database needed)
- **Tools:** Git/GitHub, Postman ([docs/POSTMAN_COLLECTION.json](./docs/POSTMAN_COLLECTION.json))

Your Gemini API key stays strictly inside `backend/.env` — it is never bundled into or exposed by the frontend.

---

## Folder Structure

```text
CodeOfDuty-BriefReady/
├── backend/
│   ├── src/
│   │   ├── config/env.js              # Environment loading & key checks
│   │   ├── controllers/               # /api/health & /api/analyze handlers
│   │   ├── middleware/                # Rate limiting & error handling
│   │   ├── prompts/                   # System rules & Gemini JSON schema
│   │   ├── routes/                    # Express route definitions
│   │   ├── services/
│   │   │   ├── geminiService.js       # Gemini wrapper, timeout & retry
│   │   │   ├── traceabilityService.js # Sequential IDs & quote verifier
│   │   │   ├── dependencyService.js   # Dependency graph builder
│   │   │   ├── priorityService.js     # 4-factor weighted question scorer
│   │   │   └── briefService.js        # Decision Map, provenance audit & brief
│   │   ├── utils/                     # Input validation & error helpers
│   │   └── server.js                  # Express entrypoint
│   ├── tests/                         # Pipeline unit tests & API smoke tests
│   ├── .env.example
│   └── render.yaml
├── frontend/
│   ├── src/
│   │   ├── components/                # Landing page, workspace, Decision Map,
│   │   │                              # Evidence viewer, Dependency graph,
│   │   │                              # Priority questions, Brief editor, Walkthrough
│   │   ├── config/                    # Sample briefs & tutorial walkthrough config
│   │   ├── services/                  # API client, localStorage & PDF generator
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── vercel.json
├── docs/
│   ├── API.md
│   ├── TESTING.md
│   └── POSTMAN_COLLECTION.json
├── BriefReady_Final_Project_Brief.pdf # Sample exported PDF (Northstar Outfitters)
└── README.md
```

---

## Running It Locally

You'll need **Node.js 18+** and a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 1. Start the backend
```bash
cd backend
npm install
cp .env.example .env
```
Open `backend/.env` and add your key:
```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```
Then run:
```bash
npm run dev
```
The API starts at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Start the frontend
In a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests to the backend automatically.

### 3. Run the automated tests
```bash
cd backend
npm test
```

---

## Sample Briefs to Try

There's no login required. Open the workspace and click any of the built-in samples — every single one runs live through the Express backend and Gemini:

1. **Northstar Outfitters** — Indian D2C clothing brand brief with an undecided payment gateway, admin dashboard, and missing shipping/budget choices.
2. **Quick Clothing Store** — Short, vague request with a tight two-week deadline.
3. **Clinic Booking Portal** — Healthcare intake & telehealth workflow (shows the app isn't hardcoded for e-commerce).
4. **Offline + Live Driver App** — Intentionally contradictory request to test conflict detection.

---

## API Endpoints

We kept the backend intentionally small and clean:

- `GET /api/health` — Checks server status and whether a Gemini key is configured.
- `POST /api/analyze` — Runs the full analysis pipeline (`{ clientRequest, projectHint }`), or regenerates a single brief section (`{ mode: "regenerate_section", section, clientRequest, currentContext }`).

Full request/response docs live in [docs/API.md](./docs/API.md). You can also import [docs/POSTMAN_COLLECTION.json](./docs/POSTMAN_COLLECTION.json) straight into Postman.

---

## Deploying

- **Backend (Render / Railway):** Point the service at `backend/` (uses [backend/render.yaml](./backend/render.yaml)), add `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `NODE_ENV=production`, and set `CORS_ORIGIN` to your live frontend URL.
- **Frontend (Vercel / Netlify):** Point the project at `frontend/` (uses [frontend/vercel.json](./frontend/vercel.json)) and set `VITE_API_BASE_URL` to your deployed backend URL.

---

## Tutorial Walkthrough

The app includes a built-in 9-step interactive walkthrough inside both the landing page and **How to Use** tab, complete with captions, narration script, and recording tips.

If you record a real screen-capture video, drop it at `frontend/public/videos/briefready-tutorial.mp4` and update `videoUrl` in `frontend/src/config/tutorialConfig.js`.

---

## Honest Limitations & What's Next

- Drafts live only in browser `localStorage` by design (no database), so clearing site data removes saved drafts. Export the PDF or copy Markdown to keep permanent copies.
- Live analysis takes roughly 12–25 seconds depending on prompt length and Gemini API latency.
- Next on our list: shareable client reply links that auto-update open questions, direct Jira/Linear/Notion export, and multi-document RFP uploads.

---

Built for **Code of Duty** — feedback, issues, and ideas are always welcome.
