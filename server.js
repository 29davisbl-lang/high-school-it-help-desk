const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const db = new sqlite3.Database(path.join(__dirname, 'tickets.db'));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/ticket', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'ticket.html'));
});

db.run(`
  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requester_name TEXT NOT NULL,
    requester_email TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`, (setupError) => {
  if (setupError) {
    console.error('Could not initialize the ticket database:', setupError);
    process.exitCode = 1;
    return;
  }

  app.post('/api/tickets', (req, res) => {
    const requesterName = String(req.body.requesterName || '').trim();
    const requesterEmail = String(req.body.requesterEmail || '').trim();
    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    const priority = String(req.body.priority || 'medium').toLowerCase();

    if (!requesterName || !title || !description) {
      return res.status(400).json({ error: 'Name, title, and description are required.' });
    }

    if (!['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).json({ error: 'Priority must be low, medium, or high.' });
    }

    db.run(
      `INSERT INTO tickets
        (requester_name, requester_email, title, description, priority)
       VALUES (?, ?, ?, ?, ?)`,
      [requesterName, requesterEmail, title, description, priority],
      function onInsert(error) {
        if (error) {
          console.error('Could not save ticket:', error);
          return res.status(500).json({ error: 'Could not save the ticket.' });
        }

        return res.status(201).json({
          id: this.lastID,
          message: 'Ticket submitted successfully.'
        });
      }
    );
  });

  app.get('/api/tickets', (_req, res) => {
    db.all(
      `SELECT id, requester_name, requester_email, title, description,
              priority, status, created_at
         FROM tickets
        ORDER BY created_at DESC, id DESC`,
      [],
      (error, rows) => {
        if (error) {
          console.error('Could not load tickets:', error);
          return res.status(500).json({ error: 'Could not load tickets.' });
        }
        return res.json(rows);
      }
    );
  });

  app.listen(port, () => {
    console.log(`IT Help Desk listening at http://localhost:${port}`);
  });
});

function shutDown() {
  db.close((error) => {
    if (error) console.error('Error closing ticket database:', error);
    process.exit(error ? 1 : 0);
  });
}

process.on('SIGINT', shutDown);
process.on('SIGTERM', shutDown);
