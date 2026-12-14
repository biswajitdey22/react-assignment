# ⚛️ React Applications Suite

A curated collection of 13 modern, production-grade React web applications built with **React**, **Vite**, **Redux Toolkit**, **Material UI**, **Recharts**, and **Modern CSS**. Each project demonstrates core frontend engineering fundamentals ranging from component composition and state management to REST CRUD APIs, debounced third-party API search, analytics dashboards, shopping carts, multi-page client-side routing, JWT authentication guards, and normalized Redux Toolkit stores.

---

## 🚀 Projects Overview

| # | Project | Focus & Core Concepts | Key Highlights |
|:---:|:---|:---|:---|
| **01** | [**DevPortfolio Pro**](./assignment1-portfolio/) | Component Architecture, Responsive Design, CSS Flex/Grid | Sleek personal developer portfolio with dynamic project showcase, skill tags, and contact forms. |
| **02** | [**StudentInfo Portal**](./assignment2-students/) | Props Drilling, Data Mapping, Dynamic Sorting | High-performance student directory with CGPA filters, departmental categorizations, and modal views. |
| **03** | [**AgriWork Employee Directory**](./assignment3-employee/) | `useState`, Complex Form State, CRUD Operations | Interactive staff directory with instant live search, role-based filtering, and employee status toggles. |
| **04** | [**SkyCast Weather Dashboard**](./assignment4-weather/) | Asynchronous Data Fetching, `useEffect`, Error Boundaries | Real-time weather intelligence with metric/imperial toggle (°C/°F), humidity/wind metrics, and forecast cards. |
| **05** | [**ProKick FC Football Store**](./assignment5-cart/) | `useReducer`, Context API, Global Cart State | Full-featured football apparel store featuring authentic cleats, jerseys, animated slide-out cart, live discount coupons, and checkout calculations. |
| **06** | [**TaskFlow Pro (Task Manager)**](./assignment6-taskmanager/) | Client-Side Routing (`react-router-dom`), URL Params, Filtering | Productive task tracker with Academic/Personal categorization, priority matrix, lifecycle progression, and customizable target due dates. |
| **07** | [**AuthShield Enterprise Manager**](./assignment7-auth/) | Authentication Guards, JWT Simulation, Protected Routes | Enterprise-grade task system featuring simulated JWT tokens, session persistence, password strength analyzer, and secure route protection. |
| **08** | [**FinPulse Expense Tracker**](./assignment8-expensetracker/) ([Live](https://assignment8-expensetracker.vercel.app)) | Controlled Forms, Recharts (Pie/Bar/Line), CSV Export | Responsive income & expense tracker with monthly summaries, category filters, 3 interactive Recharts charts, CSV export, and `localStorage` persistence. |
| **09** | [**ChroniclePress CRUD Blog**](./assignment9-blog/) ([Live](https://assignment9-blog.vercel.app)) | REST API CRUD, Axios, JSON Server (`db.json`) | Multimedia blog platform supporting text (strict 1000-word limit), images, and videos with live keyword search and full loading/error/empty handling. |
| **10** | [**CineScope Movie Explorer**](./assignment10-movies/) ([Live](https://assignment10-movies.vercel.app)) | OMDb API, Debouncing, Request Cancellation & Cache | Optimized movie & series search engine using live OMDb API via backend proxy, 450ms debounced queries, `AbortController`, pagination, full ratings/details modal, and persisted favorites. |
| **11** | [**OrderPulse OMS Dashboard**](./assignment11-dashboard/) ([Live](https://assignment11-dashboard.vercel.app)) | Material UI, Recharts, Dashboard Analytics & Tables | Order Management System analytics dashboard featuring Revenue, Sales, Orders, Customers, and Recent Orders widgets, Line/Pie charts, colored status badges, and Date Range/Category/Status filters. |
| **12** | [**NovaMart RTK E-Commerce**](./assignment12-ecommerce/) ([Live](https://assignment12-ecommerce.vercel.app)) | Redux Toolkit, `createEntityAdapter`, `createAsyncThunk`, Selectors | Full Redux Toolkit store powered by Fake Store REST API, normalized entities, memoized `createSelector` cart totals & filters, custom logging/persistence middleware, protected checkout workflow, order history, and Vitest unit tests. |
| **13** | [**AttendPulse Student Attendance ERP**](./assignment13-attendance/) ([Live](https://assignment13-attendance.vercel.app)) | Redux Toolkit Multiple Slices, Memoized Selectors, Recharts, CSV | Centralized student & attendance ERP supporting `P`/`A`/`L`/`PL`/`E` marking, composite-key duplicate prevention, configurable `<45%` shortage alerts, daily & monthly reports, Recharts charts, CSV export, and Vitest unit tests. |

---

## 🌐 Live Deployments (Vercel)

- **Assignment 08 — FinPulse Expense Tracker**: https://assignment8-expensetracker.vercel.app
- **Assignment 09 — ChroniclePress CRUD Blog**: https://assignment9-blog.vercel.app
- **Assignment 10 — CineScope Movie Explorer**: https://assignment10-movies.vercel.app
- **Assignment 11 — OrderPulse OMS Dashboard**: https://assignment11-dashboard.vercel.app
- **Assignment 12 — NovaMart RTK E-Commerce**: https://assignment12-ecommerce.vercel.app
- **Assignment 13 — AttendPulse Student Attendance ERP**: https://assignment13-attendance.vercel.app

---

## 🛠️ Tech Stack & Architecture

- **Core**: React 18+ / 19
- **Build Tooling & Testing**: Vite & Vitest
- **State Management**: Redux Toolkit (`configureStore`, `createSlice`, `createAsyncThunk`, `createEntityAdapter`, `createSelector`, Custom Middleware), React Hooks & Context API
- **UI & Visualization**: Material UI (`@mui/material`), Recharts, Vanilla Modern CSS (CSS Variables, Glassmorphism, Responsive Grid/Flexbox)
- **Networking & APIs**: Fetch API, Axios, JSON Server (`db.json`), OpenWeatherMap API, OMDb API, Fake Store REST API
- **Routing**: React Router (`Routes`, dynamic `:id` params, Protected Route guards)

---

## 💻 Getting Started

Each application is completely independent with its own isolated dependencies and dedicated dev server port (`5174`–`5186`).

### 1. Clone the repository
```bash
git clone https://github.com/biswajitdey22/react-assignment.git
cd react-assignment
```

### 2. Run any project
Navigate into any assignment directory, install its dependencies, and start the development server:

```bash
# Assignment 8: FinPulse Expense Tracker (Port 5181)
cd assignment8-expensetracker
npm install
npm run dev

# Assignment 9: ChroniclePress CRUD Blog (JSON Server on 3001 + Vite on 5182)
cd ../assignment9-blog
npm install
npm run dev

# Assignment 10: CineScope OMDb Movie Search (Backend Proxy 3003 + Vite 5183)
cd ../assignment10-movies
npm install
npm run dev

# Assignment 11: OrderPulse MUI & Recharts Dashboard (Port 5184)
cd ../assignment11-dashboard
npm install
npm run dev

# Assignment 12: NovaMart Redux Toolkit E-Commerce (Port 5185)
cd ../assignment12-ecommerce
npm install
npm run dev
npm test

# Assignment 13: AttendPulse Student Attendance System (JSON Server 3002 + Vite 5186)
cd ../assignment13-attendance
npm install
npm run dev
npm test
```

### 3. Build for Production
To create an optimized production build for any application:
```bash
npm run build
```

---

## 📂 Project Structure

```
react-assignment/
├── assignment1-portfolio/       # Personal Developer Portfolio
├── assignment2-students/        # Student Directory & Filtering
├── assignment3-employee/        # Employee Management Directory
├── assignment4-weather/         # Dynamic Weather & Forecast App
├── assignment5-cart/            # ProKick FC Football Gear E-Commerce
├── assignment6-taskmanager/     # Multi-page TaskFlow Pro System
├── assignment7-auth/            # AuthShield with JWT Protected Routes
├── assignment8-expensetracker/  # FinPulse Expense Tracker & Recharts SPA
├── assignment9-blog/            # ChroniclePress CRUD Blog (Axios + JSON Server)
├── assignment10-movies/         # CineScope OMDb Debounced Movie Explorer
├── assignment11-dashboard/      # OrderPulse Analytics Dashboard (MUI + Recharts)
├── assignment12-ecommerce/      # NovaMart Redux Toolkit E-Commerce Store
├── assignment13-attendance/     # AttendPulse Redux Toolkit Student Attendance ERP
├── .gitignore                   # Global exclusion for dependencies and build artifacts
└── README.md                    # Repository documentation
```
