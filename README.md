# Campus Doubt Solver

A college-based doubt solving platform where students post doubts with subject tags, and teachers (assigned to subjects) can give official answers. All students can view all doubts and comment.

## Features

- **Authentication**: College email only (`@walchandsangli.ac.in`), JWT, role-based (Student / Teacher)
- **Students**: Post doubts, add subject tag, view all doubts, comment, mark own doubt as resolved
- **Teachers**: View only doubts of assigned subjects, comment as official answer, mark as resolved
- **Subjects**: DSA, DBMS, OS, CN, OOPS

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT, bcrypt, email domain restriction

## Project Structure

```
/client          - React frontend
/server
  /models        - User, Doubt (with embedded Comment)
  /routes        - auth, doubts
  /controllers   - authController, doubtController
  /middleware    - auth, role, email domain validation
```

## Setup

### 1. Environment

Copy the example env and set values:

```bash
cp .env.example .env
```

Edit `.env`:

- `PORT` - Server port (default 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT signing
- `ALLOWED_EMAIL_DOMAIN` - College domain (default walchandsangli.ac.in)

### 2. Backend

```bash
cd server
npm install
npm run dev
```

Server runs at `http://localhost:5000`. API base: `/api`.

### 3. Frontend

```bash
cd client
npm install
npm run dev
```

App runs at `http://localhost:3000`. Vite proxies `/api` to the backend.

### 4. MongoDB

You need a running MongoDB. Choose one:

**Option A – MongoDB Atlas (no install, free)**  
1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and create a free account.  
2. Create a free cluster (e.g. M0).  
3. Under **Database Access** → Add user (username + password).  
4. Under **Network Access** → Add IP Address → **Allow Access from Anywhere** (or add your IP).  
5. Click **Connect** on the cluster → **Connect your application** → copy the connection string.  
6. In `server/.env` set:
   ```env
   MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/campus-doubt-solver
   ```
   Replace `YOUR_USER`, `YOUR_PASSWORD`, and the cluster host. Use the database name `campus-doubt-solver` (or add `?retryWrites=true&w=majority` at the end).

**Option B – MongoDB locally**  
1. Install [MongoDB Community](https://www.mongodb.com/try/download/community) and start the service.  
2. In `server/.env` use:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/campus-doubt-solver
   ```
   Using `127.0.0.1` instead of `localhost` avoids IPv6 connection issues on Windows.

**Option C – I have MongoDB Compass**  
Compass is a client; the **MongoDB server** must be running for both Compass and this app.

1. **Start the MongoDB server (Windows):**
   - Press `Win + R` → type `services.msc` → Enter.
   - Find **MongoDB Server** → right‑click → **Start** (or set Startup type to Automatic).
   - Or from a terminal (if MongoDB is in your PATH): run `mongod`.
2. **Connect in Compass** with: `mongodb://127.0.0.1:27017` (or the same URI you already use). If that works, the server is running.
3. **Use the same host in this app:** in `server/.env` set:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/campus-doubt-solver
   ```
   The app will create/use the database `campus-doubt-solver`. You can open that database in Compass to see users and doubts.

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register (student/teacher) |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user (protected) |
| GET | /api/doubts/subjects | List subjects |
| GET | /api/doubts | List doubts (filtered by role) |
| GET | /api/doubts/:id | Get one doubt |
| POST | /api/doubts | Create doubt (student) |
| POST | /api/doubts/:id/comments | Add comment |
| PATCH | /api/doubts/:id/resolve | Mark resolved |

## Usage

1. **Register** with a college email and choose role (Student or Teacher). Teachers must select at least one subject.
2. **Students**: Use "Post Doubt" to create a doubt with title, description, and subject. View all doubts on Dashboard and open any to comment or mark your own as resolved.
3. **Teachers**: Dashboard shows only doubts in your assigned subjects. Open a doubt to comment; check "Mark as official answer" when posting. You can mark doubts as resolved.

All users must use emails ending with `@walchandsangli.ac.in`.
