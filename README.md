# DevBoard — Sprint & Task Management Platform

**DevBoard** is a premium, startup-style developer sprint and task management application heavily inspired by modern workspace tools like Linear.app, Vercel, and Notion. It features a complete JWT authentication mechanism, real-time cross-client task updates via room-based Socket.io, and a fluid HTML5 Drag-and-Drop Kanban Board animated smoothly using Framer Motion.

---

## ⚡ Key Highlights & Architecture

- **Real-Time Synchronized Workspace**: Uses Socket.io channels separated into project-specific rooms (`projectId`). Any task creation, updates, or deletions are instantly pushed to all team members active in that project without global event pollution.
- **Buttery-Smooth Physics**: The drag-and-drop board is built on native HTML5 Drag and Drop APIs combined with Framer Motion `layout` triggers. Dropping cards or moving stages smoothly slides adjacent cards, matching the top-tier interaction feel of Linear.
- **Glassmorphic Start-Up UI**: Designed from the ground up on Tailwind CSS with a deep charcoal dark mode (`bg-zinc-950`), custom radial mesh glows, frosted glass cards, customizable priority colors, and shimmering loaders.
- **Fully Modular Codebase**: Separate cleanly organized frontend and backend trees, built to support easy scaling and robust separation of concerns.

---

## 📂 Project Structure

```
DevBoard/
├── backend/
│   ├── src/
│   │   ├── config/          # DB Config (Mongoose)
│   │   ├── controllers/     # Controller logic (Auth, Projects, Tasks)
│   │   ├── middleware/      # Protected Router (JWT) & Global Error Catch
│   │   ├── models/          # Mongoose Schemas (User, Project, Task)
│   │   └── routes/          # RESTful Endpoint Routers
│   ├── server.js            # Node/Express Entry Point + Socket.io Events
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # Glass Modals, Expandable Sidebars, Buttons, Inputs, Skeletons
    │   ├── context/         # Persistent Auth Session & Socket Provider Hooks
    │   ├── pages/           # Landing, Login, Sign Up, Dashboard, Sprint Board
    │   ├── services/        # Axios API Instancing & Request Interceptors
    │   ├── App.jsx          # Protected Route Guards & Client Routes
    │   └── main.jsx
    ├── tailwind.config.js   # Tailored Theme, Borders, and Custom Glow Shadows
    └── package.json
```

---

## 💻 Local Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or a MongoDB Atlas connection string)

### 1. Clone & Configure the Backend
Navigate to the `backend/` directory:
```bash
cd backend
npm install
```

Create a `.env` file from the example:
```bash
cp .env.example .env
```

Configure your parameters:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devboard # Your Mongo URI
JWT_SECRET=your_jwt_secret_token_key         # Secure JWT seed
NODE_ENV=development
```

Start the backend API server:
```bash
npm run dev
# The server will spin up on http://localhost:5000
```

---

### 2. Configure & Run the Frontend
Navigate to the `frontend/` directory:
```bash
cd ../frontend
npm install
```

Create a `.env` file:
```bash
cp .env.example .env
```

Set the API URL:
```env
VITE_API_URL=http://localhost:5000
```

Fire up the Vite development server:
```bash
npm run dev
# The dashboard workspace will open on http://localhost:5173
```

---

## 🧪 API Testing Instructions

You can test all endpoints using `curl` or any REST client (Postman/Insomnia).

### 1. Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Developer One", "email": "dev1@example.com", "password": "password123"}'
```
*Response contains `_id`, `name`, `email`, and `token`.*

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "dev1@example.com", "password": "password123"}'
```
*Keep the returned `token` to authenticate subsequent calls.*

### 3. Create a Project
*(Replace `<TOKEN>` with your login JWT token)*
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"title": "Sprint Delta", "description": "Revamping DevBoard analytics dashboard"}'
```

### 4. Create a Task
*(Replace `<PROJECT_ID>` with the `_id` of the project, and `<TOKEN>` with your JWT)*
```bash
curl -X POST http://localhost:5000/api/tasks/project/<PROJECT_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"title": "Implement Socket Listeners", "description": "Establish room joins in context hooks", "status": "Todo", "priority": "High"}'
```

---

## 🚀 Production Deployment Instructions

### Backend: Deploying on Render
1. Create a free account on [Render](https://render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your Git Repository.
4. Set the following details:
   - **Environment**: `Node`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. In the **Environment** tab, add your variables:
   - `MONGO_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET`: *A secure seed string*
   - `NODE_ENV`: `production`
6. Click **Deploy Web Service**. Render will spin up and provide an API URL (e.g. `https://devboard-api.onrender.com`).

---

### Frontend: Deploying on Vercel
1. Create an account on [Vercel](https://vercel.com/).
2. Click **Add New** -> **Project** and import your Git Repository.
3. In the configuration page, set:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Expand **Environment Variables** and add:
   - `VITE_API_URL`: *Your Render Backend service URL (e.g. `https://devboard-api.onrender.com`)*
5. Click **Deploy**. Vercel will build your static files and host them securely with SSL enabled!

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for details.
