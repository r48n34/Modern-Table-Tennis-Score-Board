![Modern Table Tennis Score Board Banner](./docs/banner.jpg)

# 📊 Modern Table Tennis Score Board

Better online table tennis score board — free forever, open source, fast, and smooth.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-228be6?style=for-the-badge)](https://modern-table-tennis-score-board.vercel.app/)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Mantine 9](https://img.shields.io/badge/Mantine-9-339AF0?style=for-the-badge&logo=mantine&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

[Click here for the Website](https://modern-table-tennis-score-board.vercel.app/)

## ✨ What's New

### 🚀 Core Stack Upgrade
- Upgraded to **React 19**, **Mantine v9**, **Vite 8** (powered by Rolldown & Oxc), and **TypeScript 5.9**.
- Updated Vite and React ecosystem dependencies (`@vitejs/plugin-react` v6, `vite-plugin-pwa` v2, `vite-plugin-sitemap`, `react-helmet-async` v3, `@tabler/icons-react` v3) and migrated production console/debugger stripping to Vite 8 Rolldown options.
- Removed the SSR-only `ColorSchemeScript` from client rendering to keep React 19 console output clean.

### ⚡ Scoreboard Performance Optimizations
- **Isolated Match Timer (`MatchTimer`)**: Moved the 1-second stopwatch into a dedicated memoized component so timer ticks no longer re-render the entire scoreboard or score carousels.
- **Memoized Score Carousels (`ScoreDrag`)**: Memoized slide rendering, stabilized Embla options and callbacks, and stored Embla API instances in refs instead of state—eliminating repeated listener teardown/re-subscription and unnecessary re-renders during drag interactions (especially noticeable in Multi-Board Mode).
- **Debounced Free-Text Persistence**: Buffered `Free Text` input updates locally with debounced `localStorage` syncing (flushed on blur) so typing stays smooth without blocking on synchronous serialization.
- **Derived State Cleanup**: Computed serve turn, deuce, and winner state directly during render instead of triggering extra `useEffect` render passes.

## 🛠️ Features
1. 🌟 Free forever and open source.
2. 🌐 Smooth drag-to-score carousel animations and responsive UI (Light / Dark mode).
3. 📱 PWA-ready and mobile friendly.

## 🔍 Functions
- ✅ Stores scores & match notes automatically in `localStorage`
- ✅ Automatically calculates serve rotation (including deuce rules) and displays the current server
- ✅ Multi-board mode (`/multi`) for tracking up to 4 tables simultaneously
- ✅ Easy score/match swap, reset, next-match progression, and native result sharing
- ✅ Built-in match stopwatch with auto-pause on game win and manual start/pause/reset controls
- ✅ Interactive Table Tennis Training Roadmap (`/roadmap/en`, `/roadmap/ch`)
- ✅ Multi-language support: English, 繁體中文, 简体中文, and 日本語

## 🏠 Self Hosting

> Requires **Node.js >= 20.19** (or Node 22/24+) and **Yarn**.

```bash
# Install dependencies
yarn

# Start development server
yarn dev

# Run lint checks
yarn lint

# Build for production
yarn build
```

## 🚗 License
Distributed under the `MIT License`.
