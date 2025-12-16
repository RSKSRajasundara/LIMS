# Laboratory Information Management System (LIMS)

This repository contains a full-stack Laboratory Information Management System with a React.js frontend and a Node.js/Express backend using PostgreSQL and Prisma ORM.

Quick start from a ZIP? See the beginner-friendly guide: [NEW_SETUP_README.md](./NEW_SETUP_README.md)

---

## Project Structure

```
lims-frontend/   # React frontend (client)
lims-backend/    # Node.js/Express backend (API server)
```

---

## Prerequisites

- **Node.js** (v18+ recommended)
- **npm** (v9+ recommended)
- **PostgreSQL** (running and accessible)
- **Git**

---

## 1. Clone the Repository

```sh
git clone <your-repo-url>
cd <repo-folder>
```

---

## 2. Environment Variables

You must create `.env` files for both the frontend and backend before running the project.

### Backend (`lims-backend/.env`)

Create a file named `.env` in `lims-backend/` with the following variables:

```
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
PORT=5000
NODE_ENV=development
```

Adjust values as needed for your environment.

### Frontend (`lims-frontend/.env`)

Create a file named `.env` in `lims-frontend/` with the following variable:

```
REACT_APP_API_BASE_URL=http://localhost:5000/api/v1
```

---

## 3. Install Dependencies

### Backend

```sh
cd lims-backend
npm install
```

### Frontend

```sh
cd ../lims-frontend
npm install
```

---

## 4. Database Setup

### Run Migrations & Seed Data

From the `lims-backend` directory:

```sh
# Push schema and run migrations
npm run db:push

# (Optional) Seed initial data if a seed script exists
npm run db:seed
```

---

## 5. Running the Project

### Start Backend Server

```sh
cd lims-backend
npm run dev
```

The backend will run on [http://localhost:5000](http://localhost:5000).

### Start Frontend (React) App

```sh
cd ../lims-frontend
npm start
```

The frontend will run on [http://localhost:3000](http://localhost:3000).

---

## 6. Accessing the Application

- **Frontend:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- **Health Check:** [http://localhost:5000/health](http://localhost:5000/health)

---

## 7. Additional Scripts

See `package.json` in each folder for more scripts (e.g., `test`, `build`, `db:migrate`, etc.).

---

## 8. Troubleshooting

- Ensure PostgreSQL is running and accessible.
- Double-check your `.env` files for typos or missing variables.
- If you change the Prisma schema, re-run migrations and regenerate the client:
  ```sh
  cd lims-backend
  npm run db:generate
  ```

---

## 9. Project Structure Details

See [lims-frontend/STRUCTURE_README.md](lims-frontend/STRUCTURE_README.md) for frontend details.

---

## License

This project is for educational and demonstration purposes.
