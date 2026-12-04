// 1. Импортируем фреймворк Express
const express = require('express');

// 2. Создаём экземпляр серверного приложения
const app = express();

// 3. Определяем порт
const PORT = 3000;

// 4. Раздача статических файлов из папки 'public'
app.use(express.static('public'));

// 5. Учим сервер читать JSON из тела POST-запросов
app.use(express.json());

// 6. Временное хранилище статей в оперативной памяти сервера
let articles = [
  {
    id: 1,
    title: "Почему важно питаться правильно",
    date: "25 октября 2026",
    isoDate: "2026-10-25",
    text: "Повышает энергию и работоспособность. Укрепляет иммунитет. Улучшает состояние кожи и волос. Нормализует вес. Снижает риск хронических заболеваний.",
    tags: "#вес #здоровье #иммунитет #энергия"
  },
  {
    id: 2,
    title: "Примерный рацион на день",
    date: "25 октября 2026",
    isoDate: "2026-10-25",
    text: "Завтрак 07:30-08:30 — овсянка с ягодами и орехами. Обед 12:30-13:30 — куриная грудка с гречкой и овощами. Ужин 18:30-19:30 — запечённая рыба с салатом.",
    tags: "#завтрак #обед #ужин"
  },
  {
    id: 3,
    title: "Простые советы для начала",
    date: "25 октября 2026",
    isoDate: "2026-10-25",
    text: "Пейте больше воды (1,5-2 литра в день). Ешьте больше овощей и фруктов. Не пропускайте завтрак. Ограничьте сахар и фастфуд.",
    tags: "#вода #фрукты #овощи"
  }
];

// ЭНДПОИНТ 1: Получить все статьи (GET)
app.get('/api/posts', (req, res) => {
  res.json(articles);
});

// ЭНДПОИНТ 2: Добавить новую статью (POST)
app.post('/api/posts', (req, res) => {
  const { title, date, isoDate, text, tags } = req.body;

  // Простейшая серверная валидация
  if (!title || !text) {
    return res.status(400).json({ error: 'Заголовок и текст обязательны!' });
  }

  const newArticle = {
    id: Date.now(),
    title: title,
    date: date || "Сегодня",
    isoDate: isoDate || new Date().toISOString().split('T')[0],
    text: text,
    tags: tags || "#путешествия"
  };

  articles.unshift(newArticle);
  console.log('Сервер принял новую статью:', newArticle.title);
  res.status(201).json(newArticle);
});

// ЭНДПОИНТ 3: Получить одну статью по ID (GET с динамическим параметром)
app.get('/api/posts/:id', (req, res) => {
  const postId = Number(req.params.id);
  const post = articles.find(item => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: 'Статья с таким ID не найдена' });
  }
  res.json(post);
});

// ЭНДПОИНТ 4: Удалить статью по ID (DELETE) — задание 4.3
app.delete('/api/posts/:id', (req, res) => {
  const postId = Number(req.params.id);
  const index = articles.findIndex(item => item.id === postId);

  if (index === -1) {
    return res.status(404).json({ error: 'Статья с таким ID не найдена' });
  }

  articles = articles.filter(item => item.id !== postId);
  res.status(200).json({ message: `Статья с ID ${postId} успешно удалена` });
});

// 7. Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер и API запущены: http://localhost:${PORT}`);
});