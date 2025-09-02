const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');
require('dotenv').config();
const { OpenAI } = require('openai');

const app = express();
app.use(bodyParser.json());

// Allow requests from your frontend (update in Render env or here)
const FRONTEND_URL = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: FRONTEND_URL }));

// OpenAI client
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/api/suggest', async (req, res) => {
  try {
    const { ingredients = [], preferences = {} } = req.body;
    const ing = ingredients.slice(0,12).join(', ');
    const system = "You are a helpful Kenyan home-cooking assistant. Output strict JSON.";
    const user = `Ingredients: ${ing}\nPreferences: ${JSON.stringify(preferences)}\nReturn 3 short recipes as JSON with fields: title, description, ingredients (array), steps (array), time, cost_estimate.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.6,
      max_tokens: 700
    });

    // Try to parse assistant response as JSON (best-effort)
    const text = completion.choices?.[0]?.message?.content || '';
    let payload = {};
    try {
      payload = JSON.parse(text);
    } catch (err) {
      // If OpenAI didn't return pure JSON, wrap it
      payload = { recipes: [{ title: 'AI parsing error', description: text, ingredients: [], steps: [], time: '', cost_estimate: '' }] };
    }

    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to generate recipes', details: err.message });
  }
});

app.post('/api/recipes', async (req, res) => {
  try {
    const recipe = req.body.recipe || {};
    const conn = await db();
    const [result] = await conn.execute(
      `INSERT INTO recipes (title, description, ingredients_json, steps_json, time_text, cost_estimate)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        recipe.title || null,
        recipe.description || '',
        JSON.stringify(recipe.ingredients || []),
        JSON.stringify(recipe.steps || []),
        recipe.time || '',
        recipe.cost_estimate || ''
      ]
    );
    conn.end();
    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to save recipe', details: err.message });
  }
});

app.get('/api/recipes', async (req, res) => {
  try {
    const conn = await db();
    const [rows] = await conn.execute('SELECT id, title, description, ingredients_json, steps_json, time_text, cost_estimate, created_at FROM recipes ORDER BY created_at DESC LIMIT 200');
    conn.end();
    const mapped = rows.map(r => ({
      id: r.id, title: r.title, description: r.description,
      ingredients: JSON.parse(r.ingredients_json || '[]'),
      steps: JSON.parse(r.steps_json || '[]'),
      time: r.time_text, cost_estimate: r.cost_estimate, created_at: r.created_at
    }));
    res.json({ recipes: mapped });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to fetch recipes', details: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
