# Zero Waste Recipes - Backend (Express + MySQL + OpenAI)

This is a starter backend for the Zero Waste Recipes project.
It provides API endpoints to generate AI recipe suggestions and to save/fetch recipes from MySQL.

## Files
- `server.js` - Express server and API endpoints
- `db.js` - MySQL connection helper
- `package.json` - dependencies & start script
- `.env.example` - example environment variables

## Setup (local)
1. Install dependencies:
```
npm install
```
2. Create a database and table (MySQL):
```sql
CREATE DATABASE recipes_db;
USE recipes_db;
CREATE TABLE IF NOT EXISTS recipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  ingredients_json JSON,
  steps_json JSON,
  time_text VARCHAR(50),
  cost_estimate VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
3. Create a `.env` file with:
```
DB_HOST=your-db-host
DB_USER=your-db-user
DB_PASS=your-db-pass
DB_NAME=recipes_db
OPENAI_API_KEY=your_openai_key
FRONTEND_URL=http://localhost:3000
PORT=5000
```
4. Run server:
```
node server.js
```

## Deploying to Render
1. Push this repo to GitHub.
2. Create a new Web Service on Render and connect the GitHub repo.
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Set environment variables on Render (DB_HOST, DB_USER, DB_PASS, DB_NAME, OPENAI_API_KEY, FRONTEND_URL).
6. Create MySQL database (Render offers managed DB or use PlanetScale/ClearDB).

## API Endpoints
- `POST /api/suggest` - body: `{ ingredients: [...], preferences: {...} }` → returns `{ recipes: [...] }`
- `POST /api/recipes` - body: `{ recipe: {...} }` → saves recipe to DB
- `GET /api/recipes` - returns saved recipes

## Flutter (example)
Use `http` package in Flutter to call the endpoints. Example snippet in README below.
