# SmartBin AI - Waste Detection System

AI-powered Vision-Based Waste Detection System using computer vision and deep learning for efficient automated waste classification and recycling.

## Features

- 🧠 AI-powered waste detection with 95% accuracy
- 🔐 Role-Based Access Control (RBAC)
- 👤 User & Admin roles
- 📊 Real-time analytics
- 🎨 Modern UI with dark mode support

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** FastAPI (Python)
- **Database:** MongoDB
- **Auth:** JWT with bcrypt

## Project Structure

```
smartbin-rbac-system/
├── frontend/          # React frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── auth/
│   │   ├── routes/
│   │   └── services/
│   └── requirements.txt
├── README.md
└── .gitignore
```

## Getting Started

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Admin Credentials

- **Admin Secret Key:** smartbin-admin-2026
- Register as admin and use this key to access admin dashboard
