const http = require('http');
const mysql = require('mysql2');
const url = require('url');

// Create DB connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'paintdb'
});

db.connect(err => {
  if (err) throw err;
  console.log('Connected to MySQL database');
});

// Create server
const server = http.createServer((req, res) => {
  // Enable JSON response
  res.setHeader('Content-Type', 'application/json');

  // Parse URL and query parameters
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const query = parsedUrl.query;
  const method = req.method;

  // Handle routes for paint
  if (path === '/paint' && method === 'GET') {
    if (query.id) {
      // Get single painting
      db.query('SELECT * FROM paint WHERE id = ?', [query.id], (err, result) => {
        if (err) throw err;
        res.end(JSON.stringify(result[0] || {}));
      });
    } else {
      // Get all paintings
      db.query('SELECT * FROM paint', (err, result) => {
        if (err) throw err;
        res.end(JSON.stringify(result));
      });
    }
  }

  else if (path === '/paint' && method === 'POST') {
    // Insert new painting
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { title, medium, artist, year_published, type } = JSON.parse(body);
      db.query(
        'INSERT INTO paint (title, medium, artist, year_published, type) VALUES (?, ?, ?, ?, ?)',
        [title, medium, artist, year_published, type],
        (err, result) => {
          if (err) throw err;
          res.end(JSON.stringify({ id: result.insertId, title, medium, artist, year_published, type }));
        }
      );
    });
  }

  else if (path === '/paint' && method === 'PUT') {
    // Update painting
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { title, medium, artist, year_published, type } = JSON.parse(body);
      db.query(
        'UPDATE paint SET title=?, medium=?, artist=?, year_published=?, type=? WHERE id=?',
        [title, medium, artist, year_published, type, query.id],
        (err, result) => {
          if (err) throw err;
          res.end(JSON.stringify({ id: query.id, title, medium, artist, year_published, type }));
        }
      );
    });
  }

  else if (path === '/paint' && method === 'DELETE') {
    // Delete painting
    db.query('DELETE FROM paint WHERE id=?', [query.id], (err, result) => {
      if (err) throw err;
      res.end(JSON.stringify({ message: 'Painting deleted' }));
    });
  }

  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Route not found' }));
  }
});

// Start server
const port = 3000;
server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
