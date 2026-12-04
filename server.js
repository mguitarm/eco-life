// 1. Импортируем фреймворк Express
const express = require('express');

const sqlite3 = require('sqlite3').verbose(); // Подключаем драйвер SQLite

// 2. Создаём экземпляр серверного приложения
const app = express();

// 3. Определяем порт
const PORT = 3000;

// Подключаемся к файлу базы данных. Если blog.db нет — Node.js создаст его сам
const db = new sqlite3.Database('./blog.db', (err) => {
  if (err) {
    console.error('Ошибка подключения к базе данных:', err.message);
  } else {
    console.log('Успешное подключение к базе данных SQLite (blog.db).');
  }
});

// 4. Раздача статических файлов из папки 'public'
app.use(express.static('public'));

// 5. Учим сервер читать JSON из тела POST-запросов
app.use(express.json());

// Метод serialize гарантирует, что команды к БД будут выполняться строго по очереди
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    isoDate TEXT NOT NULL,
    text TEXT NOT NULL,
    tags TEXT DEFAULT '#здоровье',
    likes INTEGER DEFAULT 0
  )`);

  db.get('SELECT COUNT(*) AS count FROM posts', (err, row) => {
    if (row.count === 0) {
      const insert = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
            db.run(insert, [
        'Почему важно питаться правильно',
        '25 октября 2026',
        '2026-10-25',
        `<ul>
            <li>Повышает энергию и работоспособность</li>
            <li>Укрепляет иммунитет</li>
            <li>Улучшает состояние кожи и волос</li>
            <li>Нормализует вес</li>
            <li>Снижает риск хронических заболеваний</li>
        </ul>`,
        '#вес #здоровье #иммунитет #энергия'
      ]);
      
      db.run(insert, [
        'Примерный рацион на день',
        '25 октября 2026',
        '2026-10-25',
        `<h4>Завтрак: 07:30 - 08:30</h4>
        <p>Овсянка с ягодами и орехами</p>
        <h4>Обед: 12:30 - 13:30</h4>
        <p>Куриная грудка с гречкой и овощами</p>
        <h4>Ужин: 18:30 - 19:30</h4>
        <p>Запечённая рыба с салатом</p>`,
        '#завтрак #обед #ужин'
      ]);
      
      db.run(insert, [
        'Простые советы для начала',
        '25 октября 2026',
        '2026-10-25',
        `<ul>
            <li>Пейте больше воды (1,5-2 литра в день)</li>
            <li>Ешьте больше овощей и фруктов</li>
            <li>Не пропускайте завтрак</li>
            <li>Ограничьте сахар и фастфуд</li>
        </ul>`,
        '#вода #фрукты #овощи'
      ]);
      console.log('Стартовые статьи успешно добавлены в базу данных.');
    }
  });
});


// ЭНДПОИНТ 1: Получить все статьи (GET)
app.get('/api/posts', (req, res) => {
  // Сортируем по id в обратном порядке (DESC), чтобы свежие статьи были сверху
  const sql = 'SELECT * FROM posts ORDER BY id DESC';
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// ЭНДПОИНТ 2: Добавить новую статью (POST) — SQL-версия
app.post('/api/posts', (req, res) => {
  const { title, date, isoDate, text, tags } = req.body;
// Серверная валидация (никогда не доверяем только фронтенду)
  if (!title || !text) {
    return res.status(400).json({ error: 'Заголовок и текст статьи обязательны!' });
  }

  const sql = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
  const params = [title, date, isoDate, text, tags || '#здоровье'];
 // Используем обычную function(err), чтобы внутри был доступен контекст this.lastID

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
     // Возвращаем клиенту статус 201 (Создано) и полный объект новой статьи с её реальным ID из БД

    res.status(201).json({
      id: this.lastID,
      title,
      date,
      isoDate,
      text,
      tags: tags || '#здоровье',
      likes: 0
    });
  });
});

// ЭНДПОИНТ 3: Получить одну статью по ID (GET с динамическим параметром)
app.get('/api/posts/:id', (req, res) => {
  const sql = 'SELECT * FROM posts WHERE id = ?';
  db.get(sql, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Статья с таким ID не найдена' });
    }
    res.json(row);
  });
});

// ЭНДПОИНТ 4: Удалить статью по ID (DELETE) — задание 4.3
app.delete('/api/posts/:id', (req, res) => {
  const sql = 'DELETE FROM posts WHERE id = ?';
  db.run(sql, [req.params.id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Статья с таким ID не найдена' });
    }
    res.status(200).json({ message: `Статья с ID ${req.params.id} успешно удалена` });
  });
});

// Что-то связанное с лайками)
app.patch('/api/posts/:id/like', (req, res) => {
  const sql = 'UPDATE posts SET likes = likes + 1 WHERE id = ?';
  db.run(sql, [req.params.id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Лайк засчитан', changes: this.changes });
  });
});

// 7. Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер и API запущены: http://localhost:${PORT}`);
});