# 🏢 Employee Management System (EMS)

A full-stack **MERN** (MongoDB, Express, React, Node.js) Employee Management System with complete CRUD operations, dashboard analytics, and responsive design.

---

## 📁 Project Structure

```
employee-management/
├── backend/                    ← Node.js + Express API
│   ├── models/
│   │   └── Employee.js         ← Mongoose schema
│   ├── routes/
│   │   ├── employeeRoutes.js   ← Employee CRUD endpoints
│   │   └── departmentRoutes.js ← Department endpoints
│   ├── .env.example            ← Environment variables template
│   ├── package.json
│   └── server.js               ← Express app entry point
├── frontend/                   ← React app
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.js       ← Sidebar + Topbar layout
│   │   ├── context/
│   │   │   └── EmployeeContext.js ← Global state management
│   │   ├── pages/
│   │   │   ├── Dashboard.js    ← Stats + charts
│   │   │   ├── EmployeeList.js ← Table with filters/pagination
│   │   │   ├── EmployeeForm.js ← Add / Edit form
│   │   │   └── EmployeeDetail.js ← Single employee view
│   │   ├── services/
│   │   │   └── api.js          ← Axios API service
│   │   ├── App.js              ← Routes
│   │   ├── index.js            ← Entry point
│   │   └── index.css           ← Global styles
│   └── package.json
├── .github/
│   └── workflows/
│       └── ci-cd.yml           ← GitHub Actions CI/CD
├── employee-management.code-workspace  ← VS Code workspace
├── api-tests.http              ← REST Client API tests
├── vercel.json                 ← Vercel frontend config
├── railway.toml                ← Railway backend config
├── Procfile                    ← Heroku config
└── README.md
```

---

## ✨ Features

- **Dashboard** — Employee stats, department pie chart, bar chart, recent hires
- **Employee List** — Sortable table, search, filter by department/status/type, pagination
- **Add Employee** — Full form with real-time validation
- **Edit Employee** — Pre-filled form with update support
- **Delete Employee** — Confirmation modal, safe delete
- **Employee Detail** — Full profile view with all data
- **Responsive Design** — Mobile-friendly sidebar + hamburger menu
- **Toast Notifications** — Success/error feedback on all actions

---

## 🚀 Local Setup

### Prerequisites
- Node.js 16+ and npm
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/employee-management.git
cd employee-management
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env and set your MONGODB_URI
npm install
npm run dev      # Starts on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Edit .env: REACT_APP_API_URL=http://localhost:5000/api
npm install
npm start        # Starts on http://localhost:3000
```

### 4. Open VS Code Workspace

```bash
# From project root:
code employee-management.code-workspace
```

This opens the project with separate backend and frontend folders, recommended extensions, and launch configurations.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | Get all employees (with filters) |
| GET | `/api/employees/stats` | Dashboard statistics |
| GET | `/api/employees/:id` | Get single employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/departments` | Get departments with counts |

### Query Parameters for GET /api/employees:
```
?page=1&limit=10&search=john&department=Engineering&status=Active&sortBy=salary&sortOrder=desc
```

---

## 📦 Employee Data Model

```js
{
  firstName, lastName,          // Required, 2-50 chars
  email,                        // Required, unique
  phone,                        // Required
  role,                         // Required (job title)
  department,                   // Enum: Engineering, Marketing, etc.
  salary,                       // Number, min 0
  employmentType,               // Full-time | Part-time | Contract | Intern
  status,                       // Active | Inactive | On Leave
  startDate,                    // Date
  skills,                       // Array of strings
  address: { street, city, state, country, zipCode },
  notes                         // Optional, max 500 chars
}
```

---

## 🌐 GitHub Deployment Guide

### Step 1: Push to GitHub

```bash
cd employee-management
git init
git add .
git commit -m "Initial commit: MERN Employee Management System"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/employee-management.git
git push -u origin main
```

### Step 2: Deploy Backend → Railway (Free Tier)

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repository
3. Add environment variables:
   ```
   MONGODB_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/employee_management
   PORT=5000
   CLIENT_URL=https://your-app.vercel.app
   NODE_ENV=production
   ```
4. Railway auto-detects `railway.toml` and deploys the backend
5. Copy the generated URL (e.g., `https://your-app.railway.app`)

### Step 3: Deploy Frontend → Vercel (Free Tier)

1. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-app.railway.app/api
   ```
4. Deploy! Your frontend will be live at `https://your-app.vercel.app`

### Step 4: Update CORS (Backend .env)

```env
CLIENT_URL=https://your-app.vercel.app
```

Redeploy the backend after updating.

---

### Alternative: Deploy Backend → Render

1. Go to [render.com](https://render.com) → New Web Service
2. Connect GitHub repo
3. Set:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add same environment variables as Railway above

---

## 🔧 GitHub Actions CI/CD

The workflow in `.github/workflows/ci-cd.yml` automatically:
- Tests backend syntax on every push
- Builds the React frontend
- Saves the build artifact
- (On main branch) signals ready for deployment

To enable automatic deploy, add these GitHub Secrets:
- `REACT_APP_API_URL` — Your deployed backend URL

---

## 🛠️ VS Code Extensions (Recommended)

- **ESLint** — Code linting
- **Prettier** — Code formatting
- **MongoDB for VS Code** — DB browsing
- **REST Client** — Test APIs with `api-tests.http`
- **ES7+ React Snippets** — Quick React snippets
- **GitLens** — Enhanced Git support

---

## 📋 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/employee_management
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### Frontend (`frontend/.env`)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🧪 Testing the API

Install the **REST Client** VS Code extension, then open `api-tests.http` and click "Send Request" above any endpoint.

---

## 📄 License

MIT License — Free for personal and commercial use.
