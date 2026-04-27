# 💪 FitTrack — Fitness Tracker App

A full-stack fitness tracking web application built with Node.js, Express, MongoDB, React, and Socket.io.

## Features
- User authentication (signup/login) with JWT
- Log workouts with type, duration, date, and notes
- Add exercises to each workout (sets, reps, weight, duration)
- Full CRUD for Workouts and Exercises
- Real-time activity feed via WebSockets
- Deployed on Render

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Backend   | Node.js, Express, MongoDB, Socket.io |
| Auth      | JWT + Bcrypt                      |
| Frontend  | React, React Router, Axios        |
| Real-Time | Socket.io                         |
| Deployment| Render                            |

---

## Data Models

### User
- name, email, password (hashed)
- Operations: signup, login, get current user

### Workout
- title, type, duration, date, notes, createdBy
- Full CRUD

### Exercise
- name, sets, reps, weight, duration, notes, workout (ref), createdBy
- Full CRUD

---

## WebSocket Events
- `workout:created` — broadcast when a new workout is logged
- `exercise:added` — broadcast when an exercise is added to a workout

---

## Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)

### Backend
```bash
cd server
npm install
cp .env.example .env
# Fill in your MONGODB_URI and JWT_SECRET in .env
npm run dev
```

### Frontend
```bash
cd client
npm install
cp .env.example .env
# Set REACT_APP_API_URL=http://localhost:5000
npm start
```

---

## Environment Variables

### Backend (`server/.env`)
| Variable      | Description                        |
|---------------|------------------------------------|
| MONGODB_URI   | MongoDB connection string          |
| JWT_SECRET    | Secret key for signing JWT tokens  |
| PORT          | Server port (default: 5000)        |
| CLIENT_URL    | Frontend URL for CORS              |

### Frontend (`client/.env`)
| Variable           | Description              |
|--------------------|--------------------------|
| REACT_APP_API_URL  | Backend API base URL     |

---

## Deployment on Render

### Backend
1. New → Web Service → connect GitHub repo
2. Root directory: `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables in Render dashboard

### Frontend
1. New → Static Site → connect GitHub repo
2. Root directory: `client`
3. Build command: `npm install && npm run build`
4. Publish directory: `build`
5. Set `REACT_APP_API_URL` to your deployed backend URL

---

## API Endpoints

### Auth
| Method | Route           | Description         |
|--------|-----------------|---------------------|
| POST   | /api/auth/signup| Register new user   |
| POST   | /api/auth/login | Login               |
| GET    | /api/auth/me    | Get current user    |

### Workouts
| Method | Route               | Description            |
|--------|---------------------|------------------------|
| POST   | /api/workouts       | Create workout         |
| GET    | /api/workouts       | Get all workouts       |
| GET    | /api/workouts/:id   | Get single workout     |
| PUT    | /api/workouts/:id   | Update workout         |
| DELETE | /api/workouts/:id   | Delete workout         |

### Exercises
| Method | Route               | Description            |
|--------|---------------------|------------------------|
| POST   | /api/exercises      | Add exercise           |
| GET    | /api/exercises      | Get exercises          |
| GET    | /api/exercises/:id  | Get single exercise    |
| PUT    | /api/exercises/:id  | Update exercise        |
| DELETE | /api/exercises/:id  | Delete exercise        |
