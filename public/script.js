document.addEventListener('DOMContentLoaded', loadProducts);

// Функция для поиска по названию 
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            const title = card.querySelector('.card-title').textContent.toLowerCase();
            card.style.display = title.includes(query) ? 'block' : 'none';
        });
    });
}

async function loadProducts() {
    const grid = document.getElementById('productGrid');
    try {
        // Запрашиваем товары у нашего сервера 
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Ошибка сервера');
        
        const products = await response.json();
        renderProducts(products);
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        if (grid) {
            grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; font-size: 18px;">Не удалось загрузить товары. Проверьте, запущен ли сервер.</p>';
        }
    }
}

function renderProducts(products) {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    
    grid.innerHTML = ''; 

    if (products.length === 0) {
        grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1;">Товары не найдены.</p>';
        return;
    }

    products.forEach(product => {
         const card = document.createElement('article');
         card.className = 'card';
         
         // Подбираем картинку по названию товара
         const imgPath = getImageForProduct(product.name);
         
         card.innerHTML = `
             <div class="card-img-wrapper">
                 <img src="${imgPath}" alt="${product.name}">
                 <button class="fav-btn" onclick="toggleFav(this)">♡</button>
             </div>
             <div class="card-info">
                 <h3 class="card-title">${product.name}</h3>
                 <div class="card-price">$${product.price}</div>
                 <button class="add-to-cart-btn" aria-label="Добавить в корзину"></button>
             </div>
         `;
         grid.appendChild(card);
     });
}

// Вспомогательная функция: связывает название из БД с файлами картинок
function getImageForProduct(name) {
    const map = {
        'Cloud Seat': 'images/armchair.jpg',
        'Arc Lamp': 'images/lamp.jpg',
        'Pebble Table': 'images/table.jpg',
        'Ocean Vase': 'images/vase.jpg',
        'Velvet Box': 'images/box.jpg',
        'Aroma Set': 'images/candles.jpg',
        'Morning Cup': 'images/cup.jpg',
        'Time Keeper': 'images/watch.jpg'
    };
    return map[name] || 'https://via.placeholder.com/300x300?text=No+Image';
}

function toggleFav(btn) {
    btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
    btn.style.color = btn.textContent === '♥' ? '#5B0015' : 'inherit';
}