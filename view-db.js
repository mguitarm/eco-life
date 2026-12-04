const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./blog.db');

db.all('SELECT * FROM posts ORDER BY id DESC', [], (err, rows) => {
  if (err) {
    console.error('Ошибка:', err.message);
    return;
  }
  console.log('=== Статьи в базе ===');
  console.table(rows);   // ← красивая таблица в терминале!
  db.close();
});