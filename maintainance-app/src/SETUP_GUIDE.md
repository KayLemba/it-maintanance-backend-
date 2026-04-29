# IT Maintenance Tracker — Rails Backend Setup Guide

## Final File Structure

```
it-tracker/
│
├── client/                          ← your existing CRA React app
│   ├── public/
│   │   └── index.html               ← replace existing
│   ├── src/
│   │   ├── index.js                 ← replace existing
│   │   ├── App.jsx                  ← replace existing
│   │   ├── Login.jsx                ← NEW
│   │   ├── api.js                   ← NEW
│   │   └── styles.css               ← replace existing
│   ├── .env                         ← copy from client .env.example
│   └── package.json                 ← replace existing
│
└── server/                          ← NEW Rails API folder
    ├── app/
    │   ├── controllers/
    │   │   ├── application_controller.rb
    │   │   └── api/
    │   │       └── v1/
    │   │           ├── auth_controller.rb
    │   │           ├── records_controller.rb
    │   │           └── checklist_controller.rb
    │   └── models/
    │       ├── user.rb
    │       ├── record.rb
    │       └── checklist.rb
    ├── config/
    │   ├── application.rb
    │   ├── boot.rb
    │   ├── environment.rb
    │   ├── routes.rb
    │   ├── database.yml
    │   └── initializers/
    │       └── jwt.rb
    ├── db/
    │   └── migrate/
    │       ├── 20240101000001_create_users.rb
    │       ├── 20240101000002_create_records.rb
    │       └── 20240101000003_create_checklists.rb
    ├── Gemfile
    ├── Procfile
    ├── .env                         ← copy from server .env.example
    └── .gitignore
```

---

## Step 1 — Set Up PostgreSQL Locally

If you don't have PostgreSQL installed:
- **Windows:** Download from https://www.postgresql.org/download/windows/
- After installing, make sure the `postgres` service is running

Create the database user (open pgAdmin or psql):
```sql
CREATE USER postgres WITH PASSWORD 'yourpassword' SUPERUSER;
CREATE DATABASE it_tracker_development OWNER postgres;
```

---

## Step 2 — Set Up the Rails Server

```bash
# Navigate to the server folder
cd server

# Install all gems
bundle install

# Copy the env file and fill in your values
cp .env.example .env
```

Edit `server/.env`:
```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/it_tracker_development
DIRECT_URL=postgresql://postgres:yourpassword@localhost:5432/it_tracker_development
JWT_SECRET=run_this_in_terminal_to_generate_one
CLIENT_URL=http://localhost:3000
RAILS_ENV=development
```

**Generate your JWT_SECRET** — open a terminal and run:
```bash
ruby -e "require 'securerandom'; puts SecureRandom.hex(64)"
```
Copy the output and paste it as your `JWT_SECRET`.

---

## Step 3 — Run Database Migrations

```bash
# Still inside /server
rails db:migrate
```

You should see output like:
```
== CreateUsers: migrating ====
== CreateRecords: migrating ==
== CreateChecklists: migrating ==
```

---

## Step 4 — Start the Rails Server

```bash
# In the server folder
rails server -p 4000
```

Test it's running — open your browser and go to:
```
http://localhost:4000/health
```
You should see: `{"status":"ok"}`

---

## Step 5 — Set Up the React Client

```bash
cd ../client

# Install dependencies (recharts is the only new one needed)
npm install

# Copy env file
cp .env.example .env
```

Your `client/.env`:
```
REACT_APP_API_URL=http://localhost:4000
```

---

## Step 6 — Start the React App

```bash
# In the client folder
npm start
```

Open http://localhost:3000 — you should see the Login screen.

Sign up with your name, email, and password. You're now logged in as a **technician**.

---

## Step 7 — Promote Yourself to Admin

Open a new terminal in the server folder and run:
```bash
rails console
```

Then in the console:
```ruby
user = User.find_by(email: "your@email.com")
user.update(role: "admin")
```

Refresh the app — you'll see the **ADMIN** badge next to your name in the sidebar.

---

## Step 8 — Deploy to Production

### Deploy Rails API to Render

1. Push your `server/` folder to a GitHub repository
2. Go to https://render.com → **New → Web Service**
3. Connect the repo and configure:
   - **Environment:** Ruby
   - **Build Command:** `bundle install && rails db:migrate`
   - **Start Command:** `bundle exec rails server -p $PORT -e $RAILS_ENV`
4. Add environment variables in the Render dashboard:
   - `DATABASE_URL` — your Supabase PostgreSQL URL (port 5432)
   - `JWT_SECRET` — same secret you generated locally
   - `CLIENT_URL` — your deployed React app URL
   - `RAILS_ENV` — `production`
   - `RAILS_MASTER_KEY` — contents of `config/master.key`
5. Deploy — Render gives you a URL like `https://it-tracker-api.onrender.com`

### Deploy React App

With CRA you can deploy to **Netlify** or **Render Static Site**:

1. Push your `client/` folder to GitHub
2. On Netlify: **New Site → Import from GitHub**
   - Build command: `npm run build`
   - Publish directory: `build`
3. Add environment variable:
   - `REACT_APP_API_URL` = your Render API URL
4. Deploy

### Update CORS

Once deployed, update your Rails server's `CLIENT_URL` environment variable on Render to your Netlify URL.

---

## How Auth Works (No Third-Party Service)

```
1. User signs up → Rails hashes password with bcrypt, saves to DB
2. User logs in  → Rails verifies password, returns a JWT token
3. React stores  → token saved to localStorage
4. Every request → React sends: Authorization: Bearer <token>
5. Rails checks  → decodes token, finds user, allows or rejects
6. Token expires → after 24 hours, user must log in again
```

---

## User Roles

| Action                        | Technician | Admin |
|-------------------------------|-----------|-------|
| View own records              | ✅        | ✅    |
| View ALL users' records       | ❌        | ✅    |
| Edit own records              | ✅        | ✅    |
| Delete own records            | ✅        | ✅    |
| Delete anyone's records       | ❌        | ✅    |
| Promote/demote users          | ❌        | ✅    |

---

## Troubleshooting

**`bundle install` fails** — Make sure you have Ruby 3.2+ installed. Run `ruby -v` to check.

**`rails db:migrate` fails** — Check your `DATABASE_URL` in `.env` is correct and PostgreSQL is running.

**CORS error in browser** — Make sure `CLIENT_URL` in `server/.env` exactly matches `http://localhost:3000` with no trailing slash.

**"Invalid or expired token"** — The token lasts 24 hours. Click Sign Out and log back in.

**`recharts` not found** — Run `npm install` inside the `client/` folder.

**Port 4000 already in use** — Run `rails server -p 4001` and update `REACT_APP_API_URL=http://localhost:4001` in client `.env`.
