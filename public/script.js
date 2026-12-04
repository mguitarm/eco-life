// ==========================================
// 1. ПЕРЕКЛЮЧАТЕЛЬ ТЕМЫ
// ==========================================
const themeButton = document.getElementById('themeBtn');
if (themeButton) {
    themeButton.addEventListener('click', function() {
        document.body.classList.toggle('dark-theme');
        if (document.body.classList.contains('dark-theme')) {
            themeButton.textContent = '☀ Светлая тема';
        } else {
            themeButton.textContent = '🌙 Темная тема';
        }
    });
}

// ==========================================
// 2. ЗАГРУЗКА СТАТЕЙ С СЕРВЕРА (Fetch API)
// ==========================================
// Глобальный массив, в котором будут храниться статьи, полученные с сервера (нужен для работы живого поиска)
let allArticles = [];
const postsContainer =
document.getElementById('postsContainer');
// Функция загрузки статей с нашего бэкенда
async function loadArticlesFromServer() {
 try {
 // 1. Отправляем GET-запрос на наш API-эндпоинт
 const response = await fetch('/api/posts');

 // 2. Превращаем полученный JSON-ответ в обычный массив объектов JS
 allArticles = await response.json();

 // 3. Отрисовываем статьи на странице (используем нашу готовую функцию из Практики №5)
 renderArticles(allArticles);
 } catch (error) {
 console.error('Не удалось загрузить статьи с сервера:', error);
 postsContainer.innerHTML = '<p>Ошибка соединения с сервером. Попробуйте позже.</p>';
 }
}
// Запускаем загрузку сразу при открытии страницы
loadArticlesFromServer();

// ==========================================
// 3. ФУНКЦИИ ДЛЯ КНОПОК
// ==========================================

// Лайк-переключатель (нажал - поставил, нажал - убрал)
function handleLike(event) {
    const button = event.currentTarget;
    const countSpan = button.querySelector('.likecount');
    let currentLikes = parseInt(countSpan.textContent);

    if (button.classList.contains('liked')) {
        button.classList.remove('liked');
        countSpan.textContent = currentLikes - 1;
        button.style.backgroundColor = ''; // Сброс цвета
        button.style.color = '';           
    } else {
        button.classList.add('liked');
        countSpan.textContent = currentLikes + 1;
        button.style.backgroundColor = '#e74c3c'; // Красный цвет
        button.style.color = 'white';
    }
}

// Сворачивание/разворачивание текста
function handleReadMore(event) {
    const btn = event.currentTarget;
    const article = btn.closest('article');
    const textBlock = article.querySelector('.article-text');
    
    if (textBlock) {
        textBlock.classList.toggle('short');
        if (textBlock.classList.contains('short')) {
            btn.textContent = 'Читать далее';
        } else {
            btn.textContent = 'Свернуть';
        }
    }
}

// Навешиваем события на новые кнопки
function attachEventListeners() {
    document.querySelectorAll('.like-btn').forEach(button => {
        button.removeEventListener('click', handleLike);
        button.addEventListener('click', handleLike);
    });
    document.querySelectorAll('.read-more-btn').forEach(btn => {
        btn.removeEventListener('click', handleReadMore);
        btn.addEventListener('click', handleReadMore);
    });
}

// ==========================================
// 4. РЕНДЕР (Отрисовка) СТАТЕЙ
// ==========================================
function renderArticles(articlesArray) {
    if (!postsContainer) return;

    postsContainer.innerHTML = '';

    if (articlesArray.length === 0) {
        postsContainer.innerHTML = '<p class="noresults">Ничего не найдено 😢 </p>';
        return;
    }

    articlesArray.forEach(article => {
        // Оборачиваем текст в <p>, чтобы line-clamp работал корректно
        const articleHtml = `
            <article>
                <header>
                    <h3>${article.title}</h3>
                    <p>Опубликовано: <time datetime="${article.isoDate}">${article.date}</time></p>
                </header>
                <div class="article-text short">
                    <p>${article.text}</p> 
                </div>
                <button class="read-more-btn">Читать далее</button>
                <footer>
                    <p>${article.tags}</p>
                    <button class="like-btn">❤ Лайк (<span class="likecount">${article.likes || 0}</span>)</button>
                </footer>
            </article>
        `;
        postsContainer.insertAdjacentHTML('beforeend', articleHtml);
    });

    attachEventListeners();
}

// ==========================================
// 5. ЖИВОЙ ПОИСК (ВОТ ОН!)
// ==========================================
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', function(event) {
        const searchText = event.target.value.toLowerCase().trim();
        
        const filteredArticles = allArticles.filter(article => {
            // Обратите внимание: в базе данных текст лежит в поле text, а не content
            const cleanContent = article.text.replace(/<[^>]+>/g, ' ').toLowerCase();
            const inTitle = article.title.toLowerCase().includes(searchText);
            const inText = cleanContent.includes(searchText);
            const inTags = article.tags.toLowerCase().includes(searchText);
            return inTitle || inText || inTags;
        });
        
        renderArticles(filteredArticles);
    });
}

// ==========================================
// 6. СКРИПТ ДЛЯ СТРАНИЦЫ РЕЦЕПТОВ (recipes.html)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.recipe-img')) {
        const recipeLikeBtns = document.querySelectorAll('.like-btn');
        recipeLikeBtns.forEach(button => {
            button.addEventListener('click', handleLike);
        });

        const recipeReadMoreBtns = document.querySelectorAll('.read-more-btn');
        recipeReadMoreBtns.forEach(btn => {
            btn.addEventListener('click', handleReadMore);
        });
    }
});

// ==========================================
// 7. ДОБАВЛЕНИЕ НОВЫХ СТАТЕЙ (ФОРМА ИЗ ПР7)
// ==========================================
const addForm = document.getElementById('addArticleForm');

if (addForm) {
  addForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const postTitleInput = document.getElementById('postTitle');
    const postTextInput = document.getElementById('postText');
    const postTagsInput = document.getElementById('postTags');

    const titleValue = postTitleInput.value.trim();
    const textValue = postTextInput.value.trim();
    const tagsValue = postTagsInput.value.trim() || "#здоровье";

    if (titleValue.length < 5 || textValue.length < 10) {
      alert('Пожалуйста, заполните заголовок (от 5 симв.) и текст (от 10 симв.)!');
      return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString('ru-RU', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
    const isoDate = today.toISOString().split('T')[0];

    const articleData = {
      title: titleValue,
      date: formattedDate,
      isoDate: isoDate,
      text: textValue,
      tags: tagsValue
    };

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(articleData)
      });

    if (response.ok) {
        const createdArticle = await response.json();
        allArticles.unshift(createdArticle);
        renderArticles(allArticles);
        addForm.reset();
      } else {
        alert('Ошибка при сохранении статьи на сервере.');
      }
    } catch (error) {
      console.error('Сетевая ошибка:', error);
      alert('Не удалось связаться с сервером.');
    }
  });
}