# Trust Elara — MERN Stack Project

A MERN stack clone of the Trust Elara healthcare services website, built during an internship.

## Live Deployment

| Service | URL |
| --- | --- |
| Backend API | https://trust-elara-backend.vercel.app |
| API health check | https://trust-elara-backend.vercel.app/api/health |
| Admin dashboard | https://trust-elara-admin.vercel.app |
| Customer storefront | https://trust-elara-customer.vercel.app |

Deployed on Vercel from the `main` branch of this repository (Root Directories:
`backend`, `admin-frontend`, `customer-frontend`). Data lives in MongoDB Atlas and
uploaded images are stored in Cloudinary.

The email and password for admin login is rahul@gmail.com and password = 123456

## Tech Stack

- **Backend:** Node.js, Express 5, MongoDB (Mongoose), JWT auth, bcrypt, Multer, Cloudinary
- **Admin Frontend:** React 19, Vite 8, React Router 7, Bootstrap 5, Axios
- **Customer Frontend:** React 19, Vite 8, React Router 7, Bootstrap 5, Axios
- **Database:** MongoDB Atlas (production)
- **Media Storage:** Cloudinary (production)
- **Deployment:** Vercel (3 projects: backend, admin frontend, customer frontend)

## Project Structure

```
backend/            Express API
  config/           MongoDB + environment config
  controllers/      Route logic
  middleware/       JWT auth + multer upload handling
  models/           Mongoose schemas
  routes/           API routes
  scripts/          Atlas data + Cloudinary image migration scripts
  utils/            Cloudinary upload helper
admin-frontend/     Admin dashboard (Vite + React)
customer-frontend/  Customer storefront (Vite + React)
DEPLOYMENT.md       Step-by-step Vercel deployment guide
```

## API Routes

| Base path | Description |
| --- | --- |
| `/api/admin` | Admin login |
| `/api/categories` | Categories CRUD (writes require admin token) |
| `/api/services` | Services CRUD (writes require admin token) |
| `/api/bookings` | Create booking |
| `/api/orders` | Create order (public), list orders (admin token) |
| `/api/user` | Customer register/login, list users (admin token) |
| `/api/health` | Health + database connectivity check |

## Local Development

1. Copy `backend/.env.example` to `backend/.env` and fill in your MongoDB Atlas URI, JWT secret, and Cloudinary credentials.
2. From `backend/`:
   ```bash
   npm install
   npm run dev
   ```
3. From `admin-frontend/`:
   ```bash
   npm install
   npm run dev
   ```
4. From `customer-frontend/`:
   ```bash
   npm install
   npm run dev
   ```

The frontends default to `http://localhost:3000/api` in local development.

## Migrating Existing Data

From `backend/` (with `backend/.env` configured):

```bash
npm run migrate:db       # local mongodb authdb -> MongoDB Atlas
npm run migrate:images   # backend/uploads -> Cloudinary + rewrite image URLs
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete Vercel deployment guide.
