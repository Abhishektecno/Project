# GrowEasy AI-Powered CSV Importer 🚀

**An intelligent CSV import system that uses AI to map any CSV format into GrowEasy CRM fields.**

Upload any CSV — Facebook Leads, Google Ads, Excel exports, Real Estate CRM — and it automatically maps columns to 15 CRM fields.

## ✨ One-Click Deploy

Deploy for free on Vercel (no credit card needed):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/groweasy-csv-importer)

## 🚀 Quick Start (Local)

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## 🎯 How It Works

| Step | What happens |
|------|-------------|
| 1. Upload | Drag & drop any CSV file |
| 2. Preview | See your data in a responsive table |
| 3. Confirm | Click "Confirm & Import with AI" |
| 4. Result | AI-mapped CRM records with summary |

## 🧠 Smart Field Mapping

| Your CSV says... | We map to... |
|-----------------|--------------|
| "Full Name", "Client Name", "Customer Name" | `name` |
| "Email", "Email Address", "E-mail" | `email` |
| "Phone", "Mobile", "Contact Number" | `mobile_without_country_code` |
| "Interested", "Hot", "New" | `crm_status: GOOD_LEAD_FOLLOW_UP` |
| "Sale Done", "Closed", "Won" | `crm_status: SALE_DONE` |

## 📋 Extracted CRM Fields

`created_at`, `name`, `email`, `country_code`, `mobile_without_country_code`, `company`, `city`, `state`, `country`, `lead_owner`, `crm_status`, `crm_note`, `data_source`, `possession_time`, `description`

## 🔧 Tech Stack

- **Frontend:** Next.js 14, React 18
- **Backend:** Next.js API Routes (serverless)
- **AI Mapping:** Rule-based engine (Mock AI) + Optional OpenAI/Gemini/Claude
- **Hosting:** Vercel (free)

## 📁 Project Structure

```
├── pages/
│   ├── index.js           # Main app
│   ├── _app.js            # App wrapper
│   └── api/
│       ├── health.js      # Health check
│       ├── preview.js     # CSV preview
│       └── process.js     # AI processing
├── components/
│   ├── DropZone.js        # Drag & drop upload
│   ├── DataTable.js       # Responsive table
│   ├── ProgressBar.js     # Processing indicator
│   └── Summary.js         # Import summary
├── lib/api.js             # API client
├── services/mockAIService.js  # AI field mapper
├── utils/csvParser.js     # CSV parsing
├── samples/               # Sample CSVs
└── vercel.json            # Vercel config
```

## 🌐 Deploy to Vercel

1. Push this repo to GitHub
2. Click the "Deploy with Vercel" button above
3. Or run: `npx vercel --prod`
4. Your app is live at `https://groweasy-csv-importer.vercel.app`

## 📧 Submission

**Email to:** varun@groweasy.ai  
**Include:** Hosted URL, GitHub URL, Position (Intern/Full-Time)

---

Built with ❤️ for GrowEasy Assignment
