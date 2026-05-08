<div align="center">

# 📡 PingBoard

### A developer productivity dashboard that actually helps you ship.

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Groq AI](https://img.shields.io/badge/AI-Groq%20Llama%203.3-F97316?style=for-the-badge)](https://groq.com)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)

**[🚀 Live Demo](https://pingboard.vercel.app)** · **[📖 Docs](#setup)** · **[🐛 Issues](https://github.com/yourusername/pingboard/issues)**

</div>

---

## ✨ What is PingBoard?

PingBoard is a **personalized productivity dashboard** for developers that combines GitHub activity, real-time weather, AI-powered planning, and focus tracking into one unified interface.

> "Not just widgets — a connected productivity system."

---

## 🎯 Features

### 🤖 AI Assistant (Groq Llama 3.3 — Free)
- Ask **"Plan my day"** and get a smart Pomodoro schedule based on your GitHub repos
- One-click "Add to Pomodoro" for each AI suggestion
- Context-aware: reads your repos, tasks, and weather automatically

### 👾 GitHub Integration
- Search any GitHub profile — **auto-remembers** last user
- Language stats bar with percentage breakdown
- **Contribution heatmap** (last 6 months)
- Recent activity feed with timestamps
- One-click "Add repo as task" button

### 🍅 Pomodoro Timer
- 25/5/15 minute work and break modes
- **Circular SVG progress ring** with glow animation
- 🔔 Sound notification on timer end (Web Audio API)
- Daily goal tracker (6 sessions) with progress dots
- Task priority system: 🔥 High / ⚡ Medium / ✓ Low
- Completed task history with timestamps
- Tasks sourced from AI or GitHub show source badge

### 📊 Productivity Analytics
- Weekly bar chart (last 7 days)
- Task completion rate with circular progress
- Streak counter and best day
- Total deep focus hours calculated

### 📈 Daily Focus Score (0–100)
- Weighted formula: Sessions + Task completion + Streak + Week consistency
- Animated score ring with grade label
- Personalised tip to improve score

### 🏆 Achievement Badges
- 15 unlockable badges across 5 categories
- Streak badges: First Step → Month Master
- Session badges: First Pomodoro → Century Club
- Visual progress bar toward completion

### ⌨️ Command Palette (`Ctrl+K`)
- Search and run any action from the keyboard
- Navigate widgets, control timer, complete tasks
- Full keyboard nav with arrow keys

### 🌤 Weather Widget
- Real-time weather via OpenWeatherMap
- **Remembers your default city**
- Context-aware insight in Today's Focus banner ("Rainy day — perfect for deep focus 🌧")

### 🎨 Design
- Glassmorphism cards with backdrop blur
- Animated mesh gradient background (4 floating blobs)
- Full dark / light mode with smooth 350ms transition
- Drag & drop widget reordering (saved to localStorage)
- Responsive — works on mobile

---

## 🛠 Tech Stack

| Category | Technology |
|---|---|
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS v3 + Custom CSS Variables |
| Routing | React Router v6 |
| AI | Groq API (Llama 3.3 70B) — **Free** |
| Weather | OpenWeatherMap API — **Free** |
| GitHub | GitHub REST API — **No auth required** |
| Storage | localStorage + Firebase Firestore |
| Audio | Web Audio API (no dependencies) |
| Fonts | Outfit (Google Fonts) |

---

## ⚡ Setup

### 1. Clone and install
```bash
git clone https://github.com/yourusername/pingboard.git
cd pingboard
npm install
```

### 2. Create `.env` file
```env
VITE_WEATHER_API_KEY=your_openweathermap_key
VITE_GROQ_API_KEY=your_groq_key

# Optional — Firebase for cross-device sync
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

### 3. Get free API keys

| Key | Where | Cost |
|---|---|---|
| `VITE_WEATHER_API_KEY` | [openweathermap.org](https://openweathermap.org/api) | Free |
| `VITE_GROQ_API_KEY` | [console.groq.com](https://console.groq.com) | Free (14,400 req/day) |

### 4. Run
```bash
npm run dev
# → http://localhost:5173
```

---

## 🚀 Deploy to Vercel

```bash
# Push to GitHub first
git add .
git commit -m "feat: initial deployment"
git push

# Then on vercel.com:
# 1. Import repo
# 2. Add environment variables
# 3. Deploy
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Ctrl+K` | Open command palette |
| `G` | Scroll to GitHub |
| `W` | Scroll to Weather |
| `Space` | Scroll to Pomodoro |
| `A` | Scroll to AI Assistant |
| `S` | Scroll to Analytics |
| `B` | Scroll to Achievements |
| `?` | Show shortcuts help |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── AIAssistantCard.jsx   # Groq-powered AI planner
│   ├── AnalyticsCard.jsx     # Weekly charts + streaks
│   ├── BadgeSystem.jsx       # Achievement badges
│   ├── CommandPalette.jsx    # Ctrl+K command palette
│   ├── FocusScore.jsx        # Daily focus score (0-100)
│   ├── GitHubCard.jsx        # GitHub search + heatmap
│   ├── GitHubHeatmap.jsx     # Contribution heatmap
│   ├── Navbar.jsx            # Top navigation
│   ├── PomodoroCard.jsx      # Timer + tasks
│   ├── TodaysFocus.jsx       # Dashboard banner
│   └── WeatherCard.jsx       # Weather widget
├── context/
│   ├── AppContext.jsx         # Global state + analytics
│   └── ThemeContext.jsx       # Dark/light mode
├── hooks/
│   ├── useAI.js              # Groq API integration
│   ├── useFirestore.js       # Firebase sync
│   ├── useGitHub.js          # GitHub API
│   ├── useTimer.js           # Pomodoro timer + sound
│   └── useWeather.js         # Weather API
├── pages/
│   └── Dashboard.jsx         # Main layout + drag/drop
├── firebase.js               # Firebase config
├── App.jsx                   # Root + mesh background
├── main.jsx                  # Entry point
└── index.css                 # Design system + animations
```

---

## 🗺 Roadmap

- [ ] Focus Music Widget (lo-fi ambient sounds)
- [ ] Firebase full sync (tasks + analytics history)
- [ ] Mobile app (React Native)
- [ ] GitHub PR tracking
- [ ] Team mode (shared dashboards)

---

<div align="center">

Built with ❤️ by [Your Name](https://github.com/yourusername)

⭐ Star this repo if it helps your productivity!

</div>