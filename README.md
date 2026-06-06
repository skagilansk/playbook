# Playbook Live

A real-time multiplayer sports tactical board for coaches.

## Setup Instructions

1. Install root dependencies (concurrently):
   ```bash
   npm install
   ```

2. Install client and server dependencies:
   ```bash
   cd client && npm install
   cd ../server && npm install
   cd ..
   ```
   *(Or just run `npm run install:all` from the root)*

3. Environment Variables:
   Copy `.env.example` to `.env` in the root directory (or in both `/server` and `/client` as needed, but the server handles `PORT` and `client` uses Vite's `.env`). 
   For Vite to see the env variables, copy `.env.example` to `client/.env` and ensure `VITE_API_URL` is set.
   For the server, copy `.env.example` to `server/.env`.

4. Database Setup:
   Ensure you have PostgreSQL running. Create a database named `playbook_live`.
   Run the schema file to create the tables:
   ```bash
   psql -U postgres -d playbook_live -f server/db/schema.sql
   ```

5. Redis Setup:
   Ensure Redis is running locally on port 6379.

6. Run the application:
   From the root folder run:
   ```bash
   npm run dev
   ```
   This will start both the Express/Socket.io server and the Vite React app.
