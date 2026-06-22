# 📊 BigQuery Release Notes Viewer

A sleek, real-time web app that fetches and displays the latest **Google BigQuery release notes** from the official Google Cloud Atom feed — with built-in **X (Twitter) sharing**.

---

## ✨ Features

- 🔴 **Live feed** — pulls directly from Google Cloud's BigQuery release notes Atom feed
- 📋 **Card-based UI** — each release note displayed as an expandable card
- 🐦 **Share on X (Twitter)** — one-click tweet composer with pre-filled content and hashtags
- 🔄 **Refresh button** — reload the feed at any time without a page refresh
- 📅 **Date badges** — human-readable dates on every update
- ⚠️ **Error handling** — graceful error states for network/parse failures

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python · Flask |
| Feed Parsing | `xml.etree.ElementTree` · `requests` |
| Frontend | Vanilla HTML · CSS · JavaScript |
| Typography | Google Fonts — Inter |
| Data Source | [Google Cloud BigQuery Release Notes](https://cloud.google.com/bigquery/docs/release-notes) |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- pip

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/BuelahEvan/buelah-event-talks-app.git
cd buelah-event-talks-app

# 2. Create and activate a virtual environment (recommended)
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS / Linux

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the app
python app.py
```

Then open your browser at **http://127.0.0.1:5000**

---

## 📁 Project Structure

```
buelah-event-talks-app/
├── app.py                  # Flask backend & Atom feed parser
├── requirements.txt        # Python dependencies
├── .gitignore
├── templates/
│   └── index.html          # Main HTML template
└── static/
    ├── style.css           # Styling & animations
    └── script.js           # Frontend logic (cards, modal, tweet composer)
```

---

## 🔌 API Endpoint

| Method | Route | Description |
|---|---|---|
| `GET` | `/` | Serves the main UI |
| `GET` | `/api/release-notes` | Returns parsed release notes as JSON |

**Sample response:**
```json
{
  "success": true,
  "count": 42,
  "entries": [
    {
      "title": "BigQuery Update — June 2026",
      "published": "2026-06-01T00:00:00Z",
      "updated": "2026-06-01T00:00:00Z",
      "link": "https://cloud.google.com/bigquery/docs/release-notes#june_01_2026",
      "content": "<p>...</p>"
    }
  ]
}
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
