# 📊 Trackify - Smart Attendance Management System

**Trackify** is a modern, full-stack web application designed to streamline attendance tracking for both students and faculty members. Featuring a stunning glassmorphism UI, role-based dashboards, and real-time attendance analytics.

## ✨ Features

- **Role-Based Access Control**: Dedicated, secure portals for both `Faculty` and `Students`.
- **Faculty Dashboard**: Allows instructors to quickly view their registered subjects, manage classes, and effortlessly bulk-mark daily attendance records.
- **Student Dashboard**: Provides students with real-time analytics on their overall standing, target-percentage subject breakdowns, and detailed chronological logs of attended vs. missed classes.
- **Dynamic Weekly Timetable**: Automatically generates an intuitive weekly schedule visualization customized per subject load.
- **Premium Aesthetics**: Built using modern web-design principles, featuring vibrant gradients, CSS glassmorphism, responsive styling, and crisp micro-animations without relying on overly heavy CSS frameworks.

## 🛠️ Tech Stack

- **Frontend**: React.js, Context API, Vanilla CSS (Glassmorphism UI)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ORM)
- **Architecture**: RESTful API integrated via Vite proxy.

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/goutham3010/Trackify-attendance-website.git
cd Trackify-attendance-website
```

### 2. Backend Setup
```bash
cd backend
npm install
# Start the Express server (runs on port 3000)
node server.js
```

### 3. Frontend Setup
Open a second terminal window.
```bash
cd frontend
npm install
# Start the Vite development server
npm run dev
```
