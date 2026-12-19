# Deploying category-project to Vercel

## Live deployment

The project is live on Vercel and deploys automatically on every push to `main` of
`https://github.com/raghav30-03/Trust-elara-mern-project`:

| Service | Production URL | Vercel project | Root Directory |
| --- | --- | --- | --- |
| Backend API | https://trust-elara-backend.vercel.app | `trust-elara-backend` | `backend` |
| Admin dashboard | https://trust-elara-admin.vercel.app | `trust-elara-admin` | `admin-frontend` |
| Customer storefront | https://trust-elara-customer.vercel.app | `trust-elara-customer` | `customer-frontend` |

Health check: https://trust-elara-backend.vercel.app/api/health

Production data lives in **MongoDB Atlas** (all existing records and password hashes
migrated) and the 12 referenced category/service images are stored in **Cloudinary**.
Production environment variables are stored in Vercel (never in Git):

- **Backend:** `MONGODB_URI` (Atlas), `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`,
  `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`,
  `CORS_ORIGINS=https://trust-elara-admin.vercel.app,https://trust-elara-customer.vercel.app`
- **Admin + customer frontends:** `VITE_API_BASE_URL=https://trust-elara-backend.vercel.app/api`,
  `VITE_ASSET_BASE_URL=https://trust-elara-backend.vercel.app`

> **Note on `MONGODB_URI`:** The production value uses the direct Atlas shard-list
> connection string (`mongodb://user:password@ac-...shard-00-00...:27017,.../authdb?ssl=true&authSource=admin&retryWrites=true&w=majority`)
> because Node's `mongodb+srv` DNS lookup failed on this Windows machine. Both forms
> connect to the same Atlas cluster.

### Redeploying

- **Automatic:** commit and push to `main` — all three Vercel projects rebuild.
- **Env var changes:** after editing any Vercel environment variable, trigger a new
  production deployment (frontends bake `VITE_*` vars in at build time).
- `vercel.json` in each frontend rewrites all routes to `/index.html`, so refreshing
  nested routes works.

---

## How this project is set up

This project is deployed as **three Vercel projects** from one GitHub repository:

| Vercel project | Root Directory | Framework | Purpose |
| --- | --- | --- | --- |
| `trust-elara-backend` | `backend` | Express (auto-detected) | REST API on Vercel Functions |
| `trust-elara-admin` | `admin-frontend` | Vite | Admin dashboard |
| `trust-elara-customer` | `customer-frontend` | Vite | Customer storefront |

Data is stored in **MongoDB Atlas** and uploaded images are stored in **Cloudinary**.
All three projects run on **Node.js 22.x**.

---

## 1. Create accounts

### MongoDB Atlas
1. Create a free **M0** cluster.
2. Create a database user (remember username + password).
3. Under **Network Access**, allow `0.0.0.0/0` (Vercel Functions use dynamic outbound IPs).
4. Copy the connection string (`mongodb+srv://...`) and make sure the database name is `authdb`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/authdb?retryWrites=true&w=majority`

### Cloudinary
1. Create a free Cloudinary account.
2. From the dashboard copy:
   - Cloud name
   - API key
   - API secret

---

## 2. Configure `backend/.env`

Create `backend/.env` (it is gitignored):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/authdb?retryWrites=true&w=majority
JWT_SECRET=<long-random-string>
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>

# Used only by scripts/migrateDbToAtlas.js
ATLAS_MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/authdb?retryWrites=true&w=majority
LOCAL_MONGODB_URI=mongodb://127.0.0.1:27017/authdb
```

For local development, `CORS_ORIGINS` can be left empty (all origins allowed) or set to
`http://localhost:5173,http://localhost:5174`.

---

## 3. Migrate existing data and images

Make sure your local MongoDB service is running, then from `backend/`:

```bash
npm install
npm run migrate:db
npm run migrate:images
```

What they do:

- `migrate:db` copies the live local `authdb` collections (`admin`, `categories`,
  `service`, `users`, `orders`, `bookings`) into Atlas, preserving `_id`s,
  timestamps, and hashed passwords.
- `migrate:images` uploads the images referenced by `categories` and `service`
  from `backend/uploads/` to Cloudinary (`elara/categories` and `elara/services`)
  and replaces each `image` field with its Cloudinary `https://` URL.

Both scripts can be re-run safely.

---

## 4. Run locally to verify

Terminal 1 — backend:

```bash
cd backend
npm run dev
```

Terminal 2 — admin:

```bash
cd admin-frontend
npm install
npm run dev
```

Terminal 3 — customer:

```bash
cd customer-frontend
npm install
npm run dev
```

Local frontend defaults point at `http://localhost:3000`. To test production builds:

```bash
cd admin-frontend && npm run build
cd customer-frontend && npm run build
```

---

## 5. Push to GitHub

From the project root:

```bash
git init
git add .
git commit -m "Prepare project for Vercel deployment"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

`Database files/`, `backend/uploads/`, `node_modules/`, `dist/`, and `.env` files are gitignored.

---

## 6. Deploy Vercel projects

Deploy the backend first so you have the API URL.

### 6.1 Backend project
- Vercel → **Add New Project** → import the GitHub repo.
- **Root Directory:** `backend`
- Framework Preset: **Express** (auto-detected) / Other
- Node.js Version: **22.x**
- Environment variables (Production, Preview, Development):

| Variable | Value |
| --- | --- |
| `MONGODB_URI` | Atlas connection string |
| `JWT_SECRET` | long random secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CORS_ORIGINS` | add later once frontend URLs exist |

Deploy. Verify:
- `https://<backend-domain>/api/health` → `{"status":"ok","database":"connected"}`
- `https://<backend-domain>/api/categories` → categories with Cloudinary image URLs.

### 6.2 Admin frontend project
- **Root Directory:** `admin-frontend`
- Framework Preset: **Vite**
- Environment variables:

| Variable | Value |
| --- | --- |
| `VITE_API_BASE_URL` | `https://<backend-domain>/api` |
| `VITE_ASSET_BASE_URL` | `https://<backend-domain>` |

Deploy.

### 6.3 Customer frontend project
- **Root Directory:** `customer-frontend`
- Framework Preset: **Vite**
- Same environment variables as admin:

| Variable | Value |
| --- | --- |
| `VITE_API_BASE_URL` | `https://<backend-domain>/api` |
| `VITE_ASSET_BASE_URL` | `https://<backend-domain>` |

Deploy.

### 6.4 Restrict CORS
Go back to the backend Vercel project, set:

```env
CORS_ORIGINS=https://<admin-domain>,https://<customer-domain>
```

Then **redeploy** the backend.

> Vite env variables are baked in at build time. After changing any `VITE_*` variable,
> you must redeploy that frontend project.

---

## 7. Production checklist

- [ ] Admin login works with your existing credentials.
- [ ] Admin categories/services display images from `res.cloudinary.com`.
- [ ] Creating/editing/deleting categories and services with image upload works.
- [ ] Direct refresh on nested routes works (e.g. `/services/category-1`).
- [ ] Customer registration and login work.
- [ ] Customer categories, services, service detail, cart, and checkout pages work.
- [ ] Placing an order shows it in Admin → Orders.
- [ ] Admin → Users lists users without exposing password hashes.
- [ ] Browser network tab shows no `localhost:3000` requests and no CORS errors.
