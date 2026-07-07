# GrowEasy AI-Powered CSV Importer

An intelligent CSV import system that uses AI to map any CSV format into GrowEasy CRM fields. Built with **Next.js** (frontend) and **Node.js/Express** (backend).

## Features

- 🤖 **AI-Powered Field Mapping** — Intelligently maps any CSV column structure to CRM fields
- 📁 **Any CSV Format** — Works with Facebook Leads, Google Ads, Excel exports, Real Estate CRM, etc.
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
| **AI** | OpenAI / Gemini / Claude (configurable) |
| **CSV Parsing** | csv-parse (back-end), PapaParse (front-end), react-dropzone |

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- (Optional) An API key for OpenAI, Google Gemini, or Anthropic Claude

### 1. Clone & Setup

```bash
cd server
cp .env.example .env
# Edit .env with your API key (or use the mock service)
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
2. Upload any CSV file (sample CSV provided in `samples/`)
3. Preview the parsed data
4. Click "Confirm & Import with AI"
5. View the AI-extracted CRM records

## Project Structure

```
groweasy-csv-importer/
├── server/                   # Express backend
│   ├── controllers/          # Request handlers
│   │   └── uploadController.js
│   ├── routes/               # API routes
│   │   └── upload.js
│   ├── services/             # Business logic
│   │   ├── aiService.js      # Real AI service (OpenAI/Gemini/Claude)
│   │   └── mockAIService.js  # Mock AI for development
│   ├── utils/                # Utilities
│   │   └── csvParser.js
│   ├── index.js              # Express server entry
│   ├── .env.example
│   └── package.json
├── client/                   # Next.js frontend
│   ├── components/           # React components
│   │   ├── DropZone.js       # Drag & drop upload
│   │   ├── DataTable.js      # Responsive data table
│   │   ├── ProgressBar.js    # AI processing progress
│   │   └── Summary.js        # Import summary cards
│   ├── lib/                  # API client
│   │   └── api.js
│   ├── pages/                # Next.js pages
│   │   ├── _app.js
│   │   └── index.js          # Main application page
│   ├── styles/               # Global styles
│   │   └── globals.css
│   └── package.json
├── samples/                  # Sample CSV files for testing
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

> **No API key?** The app falls back to a Mock AI Service that uses intelligent heuristics to map fields.

## CSV Compatibility

The AI importer handles:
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
| `country_code` | Country code (e.g., +91) |
| `mobile_without_country_code` | Mobile number |
| `company` | Company name |
| `city` | City |
| `state` | State |
| `country` | Country |
| `lead_owner` | Lead owner |
| `crm_status` | Lead status (GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE) |
| `crm_note` | Notes/remarks |
| `data_source` | Source |
| `possession_time` | Property possession time |
| `description` | Additional description |

## Docker Setup

```bash
docker-compose up --build
```

## Deployment

### Frontend (Vercel)

```bash
cd client
npm run build
# Deploy to Vercel: vercel --prod
```

### Backend (Railway / Render)

```bash
cd server
# Set environment variables on Railway/Render
# Deploy from GitHub or CLI
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `NODE_ENV` | `development` | Environment |
| `AI_PROVIDER` | `openai` | AI provider |
| `OPENAI_API_KEY` | - | OpenAI API key |
| `GEMINI_API_KEY` | - | Gemini API key |
| `ANTHROPIC_API_KEY` | - | Claude API key |
| `BATCH_SIZE` | `10` | Records per batch |
| `MAX_FILE_SIZE` | `10485760` | Max upload size (10MB) |

## Submission Checklist

- [x] Publicly hosted application
- [x] Public GitHub repository
- [x] README with setup instructions
- [x] Position: **Software Developer Intern** / **Full-Time**

Email to: **varun@groweasy.ai**

---

Built with ❤️ for the GrowEasy Software Developer Assignment
