# GrowEasy AI-Powered CSV Importer

An intelligent CSV import system that uses AI to map any CSV format into GrowEasy CRM fields. Built with **Next.js** (frontend) and **Node.js/Express** (backend).

## Features

- 🤖 **AI-Powered Field Mapping** — Intelligently maps any CSV column structure to CRM fields
- 📁 **Any CSV Format** — Works with Facebook Leads, Google Ads, Real Estate CRM exports, manual spreadsheets
- 🔍 **Smart Preview** — Review your data before AI processing
- 📊 **Beautiful Responsive Tables** — With sticky headers, sorting, and horizontal scrolling
- ⚡ **Batch Processing** — Handles large datasets with retry logic
- 🌙 **Dark Mode Support** — Automatic system preference detection
- 🔄 **Drag & Drop Upload** — Modern file upload experience
- 📋 **Import Summary** — Detailed stats on imported/skipped records

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, React 18 |
| **Backend** | Node.js, Express |
| **AI** | OpenAI / Gemini / Claude (configurable) + Mock AI (dev) |
| **CSV Parsing** | csv-parse, PapaParse, react-dropzone |

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### 1. Start Backend

```bash
cd server
cp .env.example .env      # Edit .env with your AI API key (optional)
npm install
npm run dev
# Server runs on http://localhost:5000
```

### 2. Start Frontend

```bash
cd client
npm install
npm run dev
# App runs on http://localhost:3000
```

### 3. Use the App

1. Open http://localhost:3000
2. Upload any CSV file (sample CSVs in `samples/`)
3. Preview the parsed data
4. Click **"Confirm & Import with AI"**
5. View the AI-extracted CRM records

## Project Structure

```
groweasy-csv-importer/
├── server/                      # Express backend
│   ├── controllers/
│   │   └── uploadController.js  # Upload & processing handlers
│   ├── routes/
│   │   └── upload.js            # API route definitions
│   ├── services/
│   │   ├── aiService.js         # OpenAI/Gemini/Claude integration
│   │   └── mockAIService.js     # Mock AI for development
│   ├── utils/
│   │   └── csvParser.js         # CSV parsing utilities
│   ├── index.js                 # Express server entry
│   ├── Dockerfile
│   └── package.json
├── client/                      # Next.js frontend
│   ├── components/
│   │   ├── DropZone.js          # Drag & drop upload component
│   │   ├── DataTable.js         # Responsive data table
│   │   ├── ProgressBar.js       # AI processing progress
│   │   └── Summary.js           # Import summary cards
│   ├── lib/
│   │   └── api.js               # API client
│   ├── pages/
│   │   ├── _app.js
│   │   └── index.js             # Main application
│   ├── styles/
│   │   └── globals.css          # Global styles
│   ├── Dockerfile
│   └── package.json
├── samples/                     # Sample CSV files for testing
│   ├── facebook_leads.csv
│   ├── google_ads.csv
│   └── real_estate.csv
├── docker-compose.yml
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/upload/preview` | Upload CSV for preview (no AI) |
| `POST` | `/api/upload/process` | Upload & process with AI in one step |
| `POST` | `/api/process-data` | Process previously previewed data with AI |

## AI Configuration

### Using OpenAI (Recommended)

```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
```

### Using Google Gemini

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key
GEMINI_MODEL=gemini-2.0-flash
```

### Using Anthropic Claude

```env
AI_PROVIDER=claude
ANTHROPIC_API_KEY=your-anthropic-key
ANTHROPIC_MODEL=claude-3-haiku-20240307
```

> **No API key?** The app falls back to the Mock AI Service which uses intelligent heuristics.

## CSV Compatibility

The importer handles:
- ✅ Facebook Lead Exports
- ✅ Google Ads Exports
- ✅ Real Estate CRM Exports
- ✅ Excel/Spreadsheet Exports
- ✅ Marketing Agency CSVs
- ✅ Manually Created Spreadsheets
- ✅ Any custom CSV format

## CRM Fields Extracted

| Field | Description |
|-------|-------------|
| `created_at` | Lead creation date |
| `name` | Lead name |
| `email` | Primary email |
| `country_code` | Country code (e.g., +91, +1) |
| `mobile_without_country_code` | Mobile number |
| `company` | Company name |
| `city` | City |
| `state` | State |
| `country` | Country |
| `lead_owner` | Lead owner |
| `crm_status` | Lead status |
| `crm_note` | Notes/remarks |
| `data_source` | Source |
| `possession_time` | Property possession time |
| `description` | Additional description |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `NODE_ENV` | `development` | Environment |
| `AI_PROVIDER` | `openai` | AI provider (openai/gemini/claude) |
| `OPENAI_API_KEY` | - | OpenAI API key |
| `GEMINI_API_KEY` | - | Gemini API key |
| `ANTHROPIC_API_KEY` | - | Claude API key |
| `BATCH_SIZE` | `10` | Records per AI batch |
| `MAX_FILE_SIZE` | `10485760` | Max upload size (10MB) |

## Docker Setup

```bash
docker-compose up --build
```

## Deployment

### Frontend (Vercel)

```bash
cd client
npm run build
# Deploy with: vercel --prod
```

### Backend (Railway / Render)

```bash
cd server
# Set environment variables on the platform
# Deploy from GitHub
```

## Bonus Features Implemented

- ✅ Drag & Drop upload
- ✅ Progress indicators during AI processing
- ✅ Retry mechanism for failed AI batches
- ✅ Dark mode support
- ✅ Responsive design
- ✅ Sticky table headers
- ✅ Column sorting
- ✅ Docker setup
- ✅ Well-written README with setup instructions
- ✅ Sample CSV files for testing

## Submission

**Position:** Software Developer Intern / Full-Time

**Email to:** varun@grzoweasy.ai

**Include:**
- Hosted application URL
- GitHub repository URL
- Position applying for

---

Built with ❤️ for the GrowEasy Software Developer Assignment
