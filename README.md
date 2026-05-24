# ✈️ SkyTrack — Live Flight Status Tracker

A real-time flight tracking dashboard built as part of the Elevanceskills Web Development Internship. Simulates live flight updates including delays, boarding, in-flight progress, and landing confirmations with push notifications.

## 🚀 Live Demo

[View Live →](https://your-username.github.io/flight-tracker)

## 📸 Features

- **Real-time simulation** — Mock API fires live updates every 8 seconds (delays, boarding, landings)
- **Push notifications** — Toast alerts for delay increases, departures, and arrivals
- **Multi-flight tracking** — Track unlimited flights simultaneously
- **Dynamic progress bars** — Live in-flight progress with percentage completion
- **Revised schedules** — Crossed-out original times replaced by updated ETAs
- **Flight timeline** — Expandable event log per flight with reason for delays
- **Filter panel** — Filter by On Time / Delayed / Boarding / Landed
- **Responsive design** — Works on mobile and desktop

## 🛠️ Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- Google Fonts (Sora + DM Mono)
- Font Awesome Icons 6.5

## 📁 Project Structure

```
flight-tracker/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # All styles (dark aviation theme)
├── js/
│   ├── data.js         # Mock flight data & update scripts
│   └── app.js          # App logic, rendering, notifications
└── README.md
```

## ⚙️ How to Run Locally

```bash
# Clone the repository
git clone https://github.com/your-username/flight-tracker.git

# Open in browser (no build step needed)
cd flight-tracker
# Simply open index.html in your browser
# Or use VS Code Live Server extension
```

## 🌐 How to Deploy on GitHub Pages

1. Push your code to a GitHub repository
2. Go to **Settings → Pages**
3. Under "Source", select **Deploy from a branch**
4. Select `main` branch → `/ (root)` → Save
5. Your site will be live at `https://your-username.github.io/flight-tracker`

## 📊 Mock API Design

The mock API is implemented in `js/data.js` as a sequence of timed update scripts. Each script:
- Mutates the flight state (status, delay, progress)
- Returns a notification payload
- Fires every 8 seconds via `setInterval`

Example updates simulated:
- `AI302`: Delay escalates from 65min → 80min (crew scheduling)
- `6E441`: Transitions Boarding → Departed → In-flight → Landed
- `UK955`: Progress advances to Landing
- `SG456`: Moves from Scheduled → Boarding → Departed

## 👩‍💻 Author

**Riya Vaishnav** — Elevanceskills Web Development Intern  
Built: May 2026
