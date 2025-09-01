const http = require('http');
const mysql = require('mysql2');
const url = require('url');

const db = mysql.createConnection({
  host: '192.168.1.139',
  user: 'root',
  password: 'botewifi',
  database: 'paintdb'
});

db.connect(err => {
  if (err) throw err;
  console.log('Connected to MySQL database');
});

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');

  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const query = parsedUrl.query;
  const method = req.method;

  if (path === '/paint' && method === 'GET') {
    if (query.id) {
      db.query('SELECT * FROM paint WHERE id = ?', [query.id], (err, result) => {
        if (err) throw err;
        res.end(JSON.stringify(result[0] || {}));
      });
    } else {
      db.query('SELECT * FROM paint', (err, result) => {
        if (err) throw err;
        res.end(JSON.stringify(result));
      });
    }
  }

  else if (path === '/paint' && method === 'POST') {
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

const port = 3000;
server.listen(port, () => {
  console.log(`Server running at http://192.168.1.139:${port}`);
});
