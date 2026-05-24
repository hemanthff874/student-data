# Deployment Guide - Student Database Management System

This document outlines the steps required to deploy the Student Database Management System (SDMS) to a production environment.

---

## 🏗️ Production Architecture

In a production environment:
1. The **React Frontend Client** is compiled into optimized static HTML, CSS, and JS files (`/client/dist/`).
2. The **Express Backend Server** hosts the REST API endpoints, serves the uploaded files statically, and serves the React frontend compiled assets.
3. A single Node.js instance serves both the API and frontend, simplifying network routing.

---

## 🛠️ Deployment Steps

### 1. Build the Frontend Assets
Navigate to the root directory and build the production bundle of the React client:
```bash
npm run build
```
This triggers Vite to bundle assets and output them to the `client/dist/` directory.

### 2. Configure Production Environment Variables
Create a production `.env` file inside the `server/` directory:
```env
PORT=80
MONGO_URI=mongodb://username:password@your_production_mongodb_host:27017/student_db
JWT_SECRET=your_long_random_alphanumeric_jwt_secret_string
NODE_ENV=production
```

### 3. Server Configuration for Production (Static Serving)
We configured `server/server.js` to automatically detect if `NODE_ENV === 'production'` and serve the static files from `client/dist/` if so:

```javascript
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client', 'dist', 'index.html'));
  });
}
```

This is built-in and ensures that requests not matching `/api/*` or `/uploads/*` fall back to the React router in the browser.

---

## 🚀 Hosting Options

### Option A: Self-Hosted Virtual Machine (VPS / AWS EC2 / DigitalOcean)
To host the system on your own VPS:

1. Install **Node.js** and **MongoDB** on the server.
2. Install **PM2** (a Node.js production process manager) globally:
   ```bash
   npm install pm2 -g
   ```
3. Transfer the project folder to the server and install production dependencies:
   ```bash
   npm install --omit=dev
   npm install --prefix server --omit=dev
   ```
4. Build the client assets:
   ```bash
   npm run build
   ```
5. Start the server using PM2:
   ```bash
   pm2 start server/server.js --name "student-db-system"
   ```
6. Set PM2 to automatically start on server reboot:
   ```bash
   pm2 startup
   pm2 save
   ```

### Option B: Cloud Hosting Platforms (Render / Heroku / Railway)
To deploy on platforms like Render or Railway:

1. Create a new **Web Service** linked to your code repository.
2. Set the **Build Command** to:
   ```bash
   npm install && npm install --prefix server && npm install --prefix client && npm run build
   ```
3. Set the **Start Command** to:
   ```bash
   NODE_ENV=production node server/server.js
   ```
4. Configure environment variables (`MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`) in the service settings dashboard.
5. Spin up a separate Managed MongoDB Database on the platform and link the URI.
