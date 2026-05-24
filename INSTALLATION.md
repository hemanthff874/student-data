# Installation Guide

Follow these instructions to set up, configure, and launch the Student Database Management System on your local development environment.

---

## 📋 Prerequisites

Ensure you have the following installed on your system before proceeding:

1. **Node.js**: Long-Term Support (LTS) version (v18 or higher recommended). Download from [nodejs.org](https://nodejs.org/).
2. **MongoDB Community Server**: Required to run the backend database locally. Download from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).
3. **MongoDB Shell (mongosh)** (Optional): To query the database manually from the terminal.

---

## 🛠️ Step-by-Step Local Setup

### 1. Configure the Environment
Ensure your local MongoDB service is running. On Windows, MongoDB runs as a background service by default. You can verify it by opening your terminal and typing `mongosh` or checking Windows Services (`services.msc`).

### 2. Download and Extract the Codebase
Navigate to the project root folder in your terminal:
```powershell
cd "c:\Users\HEMANTH KUMAR G\OneDrive\Desktop\student-bdms"
```

### 3. Install Project Dependencies
Run the pre-configured installation script from the root folder. This will automatically execute npm installations in the root, the `/server` folder, and the `/client` folder:
```powershell
npm run install-all
```

### 4. Create upload folder
The Express backend uses Multer to save uploaded files. The folder `server/uploads/` will be created automatically on startup, but you can also verify its existence.

### 5. Seed the Database
Before launching the server, run the database seeder to initialize the Administrator credentials and insert standard mock datasets (Courses, Student Profiles, Attendance history, and Grades marks):
```powershell
node server/seed.js
```
*Expected Terminal Output:*
```text
Connected to MongoDB for seeding...
Cleared existing records.
Admin seeded (User: admin / Pass: admin123)
Courses seeded.
Students seeded with generated QR codes.
Academic Grades seeded.
Attendance logs seeded.
Database Seeding Completed Successfully!
```

---

## 🚀 Running the Application

### Launch in Development Mode
To start both the Node.js API server and the React Vite server concurrently, run the following command from the root directory:
```powershell
npm run dev
```

This spins up:
- **Express Backend API** on `http://localhost:5000`
- **React Frontend Client** on `http://localhost:3000` (Vite proxies requests matching `/api/*` and `/uploads/*` straight to the backend).

Once active, open your browser and navigate to:
👉 **`http://localhost:3000`**

Log in using the seeded administrator credentials:
- **Username / Email**: `admin` or `admin@school.com`
- **Password**: `admin123`

---

## 🔍 Troubleshooting

### 1. Database Connection Errors
If you see the error `Database connection error: MongooseError: Operation `admins.findOne()` buffering timed out...` or `connection error`:
- Check if MongoDB is running. Run `net start MongoDB` in an Administrator Command Prompt to start the database service on Windows.
- Verify the connection URI in `server/.env`. Default is: `MONGO_URI=mongodb://127.0.0.1:27017/student_db`.

### 2. Port Conflicts
If port `3000` or `5000` is already in use:
- Open `server/.env` and change `PORT=5000` to an available port (e.g. `5001`).
- If you change the server port, adjust the proxy targets inside `client/vite.config.js` to match the new backend port.
- Change Vite port configuration in `client/vite.config.js` if port `3000` is taken.
