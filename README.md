# 🎮 Marble Game - Match 3

A fast-paced, colorful match-3 marble game with 30-second rounds and highscore tracking.

(build with Claude Code)

## ✨ Features

- **6×6 Grid**: Colorful marbles with 7 distinct colors
- **30-Second Timer**: Quick, exciting rounds
- **Match-3 Gameplay**: Swap adjacent marbles to make rows/columns of 3+
- **Cascade System**: Automatic marble drops and combos
- **Invalid Move Animation**: Visual feedback for invalid swaps
- **Highscore System**: Backend-powered leaderboard
- **Responsive Design**: Works on desktop and mobile

## 🎯 Game Rules

1. **Swapping**: Click two adjacent marbles (up/down/left/right) to swap them
2. **Valid Moves**: Swaps must create at least one match of 3+ marbles
3. **Invalid Moves**: Cost 5 points and revert with animation
4. **Scoring**: +1 point per marble popped (including cascades)
5. **Time Limit**: 30 seconds per game

## 🚀 Quick Start

### Option 1: Static File (No Highscores)
Simply open `index.html` in your browser to play without highscore functionality.

### Option 2: Full Setup with Backend
1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Server**:
   ```bash
   npm start
   ```

3. **Play the Game**:
   Open http://localhost:3000 in your browser

## 🛠 Development

- **Start with auto-reload**:
  ```bash
  npm run dev
  ```

- **Files**:
  - `index.html` - Game UI
  - `style.css` - Styling and animations
  - `script.js` - Game logic
  - `server.js` - Backend API for highscores
  - `highscores.json` - Score storage (auto-created)

## 🏆 Highscore System

The backend provides:
- **GET /api/highscores** - Retrieve top 10 scores
- **POST /api/highscores** - Submit new score
- Automatic ranking and top-10 detection
- Input validation and security measures

## 🎨 Game Updates

Recent improvements:
- ✅ Removed button focus outlines
- ✅ Changed from 8×8 to 6×6 board
- ✅ Added invalid move animations
- ✅ Integrated highscore backend

## 📱 Browser Support

Works in all modern browsers supporting:
- ES6+ JavaScript
- CSS Grid
- Fetch API
- CSS Animations

Enjoy the game! 🎮
