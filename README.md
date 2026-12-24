# Campus Event Registration System (FSD3 – MT2)

A full-stack web application for managing campus events and student registrations using **React.js (Vite)**, **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**.

**Student Details**
- **Name:** Ayush Gangwar
- **Roll No.:** 2500320100367
- **Repository:** https://github.com/ayush-x-coder/fsd3-mt2.git

## Live Demo (Deployed on Render)
- **Frontend App:** https://fsd3-mt2-frontend-upht.onrender.com
- **Backend API:** https://fsd3-mt2-backend-gwcw.onrender.com
- **API Health Check:** https://fsd3-mt2-backend-gwcw.onrender.com/api/health

> *Note: The backend runs on Render's Free tier and may take ~30–60 seconds to wake up on the first request after inactivity.*

---

## Project Structure

```text
fsd3-mt2/
├── frontend/
│   ├── public/
│   │   └── _redirects
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── EventForm.jsx
│   │   │   ├── EventList.jsx
│   │   │   └── RegistrationForm.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Events.jsx
│   │   │   └── Registrations.jsx
│   │   ├── services/
│   │   │   ├── event.service.js
│   │   │   └── registration.service.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Event.js
│   │   └── Registration.js
│   ├── controllers/
│   │   ├── event.controller.js
│   │   └── registration.controller.js
│   ├── routes/
│   │   ├── event.routes.js
│   │   └── registration.routes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## Features

### 1. Event Management
- Add a new event with title, description, category (`Workshop`, `Seminar`, `Hackathon`, `Competition`), venue, event date, and maximum participants.
- Display all available events with live registration count and remaining seat capacity.
- Search events by title and filter by category.
- Delete an existing event (also cleans up its associated registrations).

### 2. Student Registration
- Register a student with name, roll number, email, department, and event selection.
- Full client-side and server-side validation:
  - All fields are mandatory.
  - Selected event must exist.
  - Duplicate registration check (a student cannot register twice for the same event, enforced by controller logic and a unique compound MongoDB index on `{ rollNumber, eventId }`).
  - Maximum participants capacity check.
- View all registered students along with their selected event details, search, and event filter.

### 3. Dashboard & Persistent Footer
- Real-time metrics: total events, total registrations, upcoming events, and available seats.
- Category distribution bars, upcoming events list, and recent registrations table.
- Student name and roll number displayed in the footer across all frontend pages.

---

## Database Schema (`CampusEventDB`)

Both schemas use `{ timestamps: true }` to automatically maintain `createdAt` and `updatedAt`.

### `events` Collection
| Field | Type | Constraints |
| --- | --- | --- |
| `title` | String | Required, trimmed |
| `description` | String | Required, trimmed |
| `category` | String | Required, enum: `Workshop`, `Seminar`, `Hackathon`, `Competition` |
| `venue` | String | Required, trimmed |
| `eventDate` | Date | Required |
| `maxParticipants` | Number | Required, positive integer |

### `registrations` Collection
| Field | Type | Constraints |
| --- | --- | --- |
| `studentName` | String | Required, trimmed |
| `rollNumber` | String | Required, trimmed, uppercase |
| `email` | String | Required, trimmed, lowercase, valid email |
| `department` | String | Required, trimmed |
| `eventId` | ObjectId | Required, ref: `Event` |

Unique compound index: `{ rollNumber: 1, eventId: 1 }`

---

## REST API Endpoints

### Event APIs
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/events` | Add a new event |
| `GET` | `/api/events` | Get all events (supports optional `?search=` and `?category=`) |
| `DELETE` | `/api/events/:id` | Delete an event and its registrations |

### Student Registration APIs
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/registrations` | Register a student for an event |
| `GET` | `/api/registrations` | Get all registrations with populated event details (supports optional `?eventId=`) |

### Health Check
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API and MongoDB connection status |

---

## Local Setup & Execution

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local MongoDB server or MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update MONGODB_URI in .env with your local or Atlas MongoDB connection string
npm run dev
```
The backend runs at `http://localhost:5000`.

### 2. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
# Ensure VITE_API_BASE_URL=http://localhost:5000/api
npm run dev
```
The frontend runs at `http://localhost:5173`.

---

## Deployment on Render

### Backend (Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `PORT` (Render provides this automatically; defaults to `5000`)
  - `MONGODB_URI` = your MongoDB Atlas connection string
  - `CLIENT_URL` = your deployed Render frontend URL (e.g., `https://fsd3-mt2-frontend.onrender.com`)

### Frontend (Static Site)
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_BASE_URL` = your deployed Render backend URL with `/api` (e.g., `https://fsd3-mt2-backend.onrender.com/api`)
- Client-side SPA routing is pre-configured via `frontend/public/_redirects`.

---

## Security Notes
- `.env` files and `node_modules/` are excluded via `.gitignore`.
- Use `.env.example` as a template for environment variables.
