// 1. ДАННЫЕ ПОЛЬЗОВАТЕЛЯ И КАТАЛОГА
let userBalance = 45.00;

const products = [
    {
        id: 101,
        title: "Кружевные стринги (Бордо)",
        seller: "Alina_Sweet",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
        rating: "5.0 (34)",
        category: "panties",
        price: 35.00,
        image: "https://images.unsplash.com/photo-1583846783214-7229a91b20ed?w=600",
        tags: ["2 дня носки", "Фитнес", "Духи"]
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
        tags: ["3 дня носки", "Без стирки"]
    },
    {
        id: 103,
        title: "Черные сетчатые чулки",
        seller: "Katya_Fox",
        avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100",
        rating: "5.0 (42)",
        category: "stockings",
        price: 45.00,
        image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600",
        tags: ["1 вечер", "Духи Tom Ford"]
    },
    {
        id: 104,
        title: "Спортивный компрессионный топ",
        seller: "Sporty_Girl",
        avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100",
        rating: "4.8 (11)",
        category: "sport",
        price: 50.00,
        image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
        tags: ["Интенсив", "Запах тела"]
    }
];

// 2. ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ (КАТАЛОГ / СДЕЛКИ / ЧАТ)
function switchTab(tabName) {
    // Скрываем все вкладки
    document.querySelectorAll('.tab-view').forEach(tab => tab.classList.remove('active'));
    // Убираем подсветку на мобильной панели
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

    // Активируем нужную вкладку
    const activeTab = document.getElementById(`tab-${tabName}`);
    if (activeTab) activeTab.classList.add('active');

    // Подсвечиваем кнопку в мобильном меню
    const activeNavBtn = document.getElementById(`nav-btn-${tabName}`);
    if (activeNavBtn) activeNavBtn.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 3. РЕНДЕР КАТАЛОГА
const grid = document.getElementById('productsGrid');

function renderProducts(items) {
    grid.innerHTML = '';
    items.forEach(p => {
        const rubPrice = Math.round(p.price * 92);
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="card-seller">
                <div class="seller-info">
                    <img src="${p.avatar}" class="seller-avatar">
                    <span class="seller-name">@${p.seller}</span>
                    <span class="seller-badge">✓</span>
                </div>
                <div style="font-size: 11px; color: #FFB300;">★ ${p.rating}</div>
            </div>
            <div class="card-img-wrapper">
                <img src="${p.image}" class="card-img" alt="${p.title}">
                <div class="watermark">НОШЕНО ID:${p.id}</div>
            </div>
            <div class="card-details">
                <div class="card-title">${p.title}</div>
                <div class="tags-row">
                    ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
                </div>
                <div class="price-row">
                    <div>
                        <div class="price-crypto">${p.price.toFixed(2)} USDT</div>
                        <div class="price-rub">~${rubPrice} ₽</div>
                    </div>
                </div>
                <button class="btn btn-primary" onclick="openProductDetails(${p.id})">Заказать (Escrow)</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 4. СИСТЕМА DLP (DATA LOSS PREVENTION) В ЧАТЕ
// Паттерны для поиска номеров телефонов, телеграм-ников и ссылок
const dlpPatterns = [
    /(?:\+7|8)[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}/, // Телефоны РФ
    /\b\d{10,11}\b/, // Любые 10-11 цифр подряд
    /@[\w\d_]{4,}/, // Никнеймы (@username)
    /(?:t\.me|telegram|телеграм|телега|тг|whatsapp|ватсап|vk\.com|инста)/i, // Мессенджеры
    /https?:\/\/[^\s]+/ // Ссылки
];

function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    // Проверка DLP-фильтром
    const isViolation = dlpPatterns.some(pattern => pattern.test(text));

    const chatBox = document.getElementById('chatMessages');

    if (isViolation) {
        // Блокируем отправку и выводим системное предупреждение
        const errorMsg = document.createElement('div');
        errorMsg.style.cssText = "background: rgba(255,61,113,0.15); border: 1px solid #FF3D71; color: #FF3D71; padding: 8px 12px; border-radius: 8px; font-size: 11px; text-align: center;";
        errorMsg.innerText = "⚠️ [DLP Защита]: Сообщение заблокировано! Попытка обмена внешними контактами (Telegram / Телефон) запрещена правилами сервиса.";
        chatBox.appendChild(errorMsg);
    } else {
        // Отправляем нормальное сообщение
        const msg = document.createElement('div');
        msg.className = 'msg outgoing';
        msg.innerHTML = `${text} <span class="msg-time">Только что</span>`;
        chatBox.appendChild(msg);
    }

    input.value = '';
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Отправка сообщений по Enter
document.getElementById('chatInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// 5. РАЗБЛОКИРОВКА ПЛАТНОГО МЕДИА В ЧАТЕ (PPV)
function unlockMedia() {
    if (userBalance < 3.00) {
        alert('Недостаточно USDT на балансе! Пополните кошелек.');
        return;
    }
    userBalance -= 3.00;
    updateBalanceDisplay();

    // Скрываем блюр-бокс и показываем фото
    document.querySelector('.ppv-blur-box').style.display = 'none';
    const img = document.getElementById('ppvImage');
    img.style.display = 'block';
}

// 6. ФИНАНСЫ И ESCROW
function updateBalanceDisplay() {
    document.getElementById('topWalletBalance').innerText = userBalance.toFixed(2) + ' USDT';
    document.getElementById('modalWalletBalance').innerText = userBalance.toFixed(2) + ' USDT';
}

function topUpBalance(amount) {
    userBalance += amount;
    updateBalanceDisplay();
    alert(`Баланс успешно пополнен на ${amount} USDT!`);
}

function confirmDelivery() {
    alert('🎉 Сделка успешно завершена! Средства переведены на баланс продавца. Спасибо за использование гарант-сервиса «НОШЕНО»!');
    document.querySelector('.deal-card').style.opacity = '0.5';
    document.querySelector('.badge-status').innerText = 'Завершено';
    document.querySelector('.badge-status').style.background = '#00E676';
}

// Кастомизатор заказа
function openProductDetails(id) {
    const p = products.find(x => x.id === id);
    const details = document.getElementById('modalProductDetails');
    details.innerHTML = `
        <h3 style="margin-bottom: 6px;">${p.title}</h3>
        <p style="color: #6E6E82; font-size: 13px; margin-bottom: 14px;">Продавец: @${p.seller} (Гарант Escrow)</p>
        
        <div class="custom-option">
            <label><input type="checkbox" id="optProof" onchange="calcTotal(${p.price})"> Видео упаковки</label>
            <span>+15 USDT</span>
        </div>
        <div class="custom-option">
            <label><input type="checkbox" id="optPerfume" onchange="calcTotal(${p.price})"> Любимые духи</label>
            <span>+5 USDT</span>
        </div>

        <div style="margin: 16px 0; border-top: 1px solid #232332; padding-top: 12px; display: flex; justify-content: space-between; align-items: center;">
            <span>К холдированию:</span>
            <span id="totalPriceDisplay" style="font-size: 20px; font-weight: 800; color: #FF2E63;">${p.price.toFixed(2)} USDT</span>
        </div>

        <button class="btn btn-primary" onclick="createEscrowOrder(${p.price})">Оплатить через Escrow</button>
    `;
    openModal('productModal');
}

function calcTotal(basePrice) {
    let total = basePrice;
    if (document.getElementById('optProof')?.checked) total += 15;
    if (document.getElementById('optPerfume')?.checked) total += 5;
    document.getElementById('totalPriceDisplay').innerText = total.toFixed(2) + ' USDT';
}

function createEscrowOrder(basePrice) {
    closeModal('productModal');
    switchTab('deals');
    alert('Заказ оформлен! Деньги заморожены в Escrow. Статус доставки обновлен на экране «Сделки».');
}

// 7. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ МОДАЛОК
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }
function openDisputeModal() { openModal('disputeModal'); }

// Инициализация
renderProducts(products);
