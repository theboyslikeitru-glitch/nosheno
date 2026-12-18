// ТЕСТОВЫЕ ТОВАРЫ (Имитация базы данных)
const products = [
    {
        id: 101,
        title: "Кружевные шелковые стринги (Бордо)",
        seller: "Alina_Sweet",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
        rating: "5.0 (34)",
        category: "panties",
        price: 35.00,
        image: "https://images.unsplash.com/photo-1583846783214-7229a91b20ed?w=600",
        tags: ["2 дня носки", "Фитнес-зал", "Сладкий парфюм"]
    },
    {
        id: 102,
        title: "Белые спортивные носочки",
        seller: "Kitsune_Feet",
        avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100",
        rating: "4.9 (18)",
        category: "socks",
        price: 25.00,
        image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=600",
        tags: ["3 дня носки", "Без стирки", "Кардио"]
    },
    {
        id: 103,
        title: "Черные сетчатые чулки с поясом",
        seller: "Katya_Fox",
        avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100",
        rating: "5.0 (42)",
        category: "stockings",
        price: 45.00,
        image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600",
        tags: ["Вечеринка", "1 вечер", "Духи Tom Ford"]
    },
    {
        id: 104,
        title: "Спортивный топ после тренировки",
        seller: "Sporty_Girl",
        avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100",
        rating: "4.8 (11)",
        category: "sport",
        price: 50.00,
        image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
        tags: ["Интенсивный кроссфит", "Естественный запах"]
    }
];

// РЕНДЕР КАРТОЧЕК В СЕТКУ
const grid = document.getElementById('productsGrid');

function renderProducts(items) {
    grid.innerHTML = '';
    items.forEach(p => {
        const rubPrice = Math.round(p.price * 92); // Курс USDT к рублю
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="card-seller">
                <div class="seller-info">
                    <img src="${p.avatar}" class="seller-avatar">
                    <span class="seller-name">@${p.seller}</span>
                    <span class="seller-badge">✓ 18+</span>
                </div>
                <div style="font-size: 12px; color: #FFB300;">★ ${p.rating}</div>
            </div>
            <div class="card-img-wrapper">
                <img src="${p.image}" class="card-img" alt="${p.title}">
                <div class="watermark">НОШЕНО ID: ${p.id}</div>
            </div>
            <div class="card-details">
                <div class="card-title">${p.title}</div>
                <div class="tags-row">
                    ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                </div>
                <div class="price-row">
                    <div>
                        <div class="price-crypto">${p.price.toFixed(2)} USDT</div>
                        <div class="price-rub">~${rubPrice.toLocaleString()} ₽</div>
                    </div>
                </div>
                <button class="btn btn-primary" onclick="openProductDetails(${p.id})">Заказать через Escrow</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// ФИЛЬТРАЦИЯ ПО КАТЕГОРИЯМ
document.querySelectorAll('.category-chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.category-chip').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const cat = e.target.dataset.category;
        if(cat === 'all') {
            renderProducts(products);
        } else {
            renderProducts(products.filter(p => p.category === cat));
        }
    });
});

// ПОИСК ПО ТЕКСТУ
document.getElementById('searchInput').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = products.filter(p => 
        p.title.toLowerCase().includes(val) || 
        p.tags.some(t => t.toLowerCase().includes(val)) ||
        p.seller.toLowerCase().includes(val)
    );
    renderProducts(filtered);
});

// ОКНО КАСТОМИЗАЦИИ ТОВАРА
function openProductDetails(id) {
    const p = products.find(x => x.id === id);
    const details = document.getElementById('modalProductDetails');
    details.innerHTML = `
        <h2 style="margin-bottom: 8px;">${p.title}</h2>
        <p style="color: #6E6E82; font-size: 14px; margin-bottom: 16px;">Продавец: @${p.seller} (Гарантия Escrow)</p>
        
        <h4 style="margin-bottom: 10px;">Кастомизация заказа:</h4>
        <div class="custom-option">
            <label><input type="checkbox" id="optProof" onchange="calcTotal(${p.price})"> Видео распаковки и упаковки</label>
            <span>+15 USDT</span>
        </div>
        <div class="custom-option">
            <label><input type="checkbox" id="optPerfume" onchange="calcTotal(${p.price})"> Нанести духи продавца</label>
            <span>+5 USDT</span>
        </div>
        <div class="custom-option">
            <label><input type="checkbox" id="optExtraDay" onchange="calcTotal(${p.price})"> Дополнительный день носки</label>
            <span>+10 USDT</span>
        </div>

        <div style="margin: 20px 0; border-top: 1px solid #232332; padding-top: 14px; display: flex; justify-content: space-between; align-items: center;">
            <span>Итого к холдированию:</span>
            <span id="totalPriceDisplay" style="font-size: 22px; font-weight: 800; color: #FF2E63;">${p.price.toFixed(2)} USDT</span>
        </div>

        <button class="btn btn-primary" onclick="alert('Заказ создан! Сумма заморожена в Escrow. Продавец формирует отправку в постамат.')">Оплатить и заморозить в Escrow</button>
    `;
    openModal('productModal');
}

function calcTotal(basePrice) {
    let total = basePrice;
    if(document.getElementById('optProof')?.checked) total += 15;
    if(document.getElementById('optPerfume')?.checked) total += 5;
    if(document.getElementById('optExtraDay')?.checked) total += 10;
    document.getElementById('totalPriceDisplay').innerText = total.toFixed(2) + ' USDT';
}

// УПРАВЛЕНИЕ МОДАЛКАМИ
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

// ПЕРВЫЙ ЗАПУСК
renderProducts(products);