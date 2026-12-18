```javascript
let userBalance = parseFloat(localStorage.getItem('nosheno_balance')) || 45.00;

const defaultProducts = [
    {
        id: 101,
        title: "Кружевные стринги (Бордо)",
        seller: "Alina_Sweet",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
        rating: "5.0 (34)",
        category: "panties",
        price: 35.00,
        image: "https://images.unsplash.com/photo-1583846783214-7229a91b20ed?w=600",
        tags: ["2 дня носки", "Фитнес", "Духи Cherry"]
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
        tags: ["3 дня носки", "Без стирки", "Спорт"]
    },
    {
        id: 103,
        title: "Черные сетчатые чулки",
        seller: "Alina_Sweet",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
        rating: "5.0 (42)",
        category: "stockings",
        price: 45.00,
        image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600",
        tags: ["1 вечер", "Кружево", "Парфюм"]
    },
    {
        id: 104,
        title: "Спортивный компрессионный топ",
        seller: "Alina_Sweet",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
        rating: "4.8 (11)",
        category: "sport",
        price: 50.00,
        image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600",
        tags: ["Интенсив", "Запах тела"]
    }
];

let products = JSON.parse(localStorage.getItem('nosheno_products')) || defaultProducts;

const models = {
    "Alina_Sweet": {
        name: "Alina_Sweet",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        rating: 5.0,
        orders: 42,
        reviews: 38,
        bio: "Студентка, занимаюсь йогой и кроссфитом. Все вещи натурально ношены без стирки. Духи: Tom Ford Lost Cherry 🍒",
        shoesSize: "37",
        height: "168 см"
    },
    "Kitsune_Feet": {
        name: "Kitsune_Feet",
        avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
        rating: 4.9,
        orders: 19,
        reviews: 18,
        bio: "Фаворит среди любителей белых хлопковых носочков. Ношу на пробежки и в зал. Фото/видео пруфы в ЛС.",
        shoesSize: "36",
        height: "162 см"
    }
};

let uploadedLotImageBase64 = "";

function previewLotImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedLotImageBase64 = e.target.result;
            document.getElementById('uploadPlaceholder').style.display = 'none';
            const img = document.getElementById('imagePreview');
            img.src = uploadedLotImageBase64;
            img.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function handleCreateLot(event) {
    event.preventDefault();

    if (!uploadedLotImageBase64) {
        showToast("Фото обязательно", "Загрузи фото лота для публикации!", "danger");
        return;
    }

    const title = document.getElementById('lotTitle').value;
    const category = document.getElementById('lotCategory').value;
    const days = document.getElementById('lotDays').value;
    const feature = document.getElementById('lotFeature').value;
    const price = parseFloat(document.getElementById('lotPrice').value);

    const newProduct = {
        id: Date.now().toString().slice(-4),
        title: title,
        seller: "Me_Model",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
        rating: "5.0 (New)",
        category: category,
        price: price,
        image: uploadedLotImageBase64,
        tags: [days, feature]
    };

    products.unshift(newProduct);
    localStorage.setItem('nosheno_products', JSON.stringify(products));

    renderProducts(products);
    closeModal('createLotModal');
    showToast("Лот опубликован", "Товар успешно добавлен в общий каталог!", "success");

    document.getElementById('createLotForm').reset();
    document.getElementById('uploadPlaceholder').style.display = 'block';
    document.getElementById('imagePreview').style.display = 'none';
    uploadedLotImageBase64 = "";
}

function showToast(title, desc, type = "info") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    let icon = "✨";
    if (type === "success") icon = "✅";
    if (type === "danger") icon = "⛔";

    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <div>
            <div class="toast-title">${title}</div>
            <div class="toast-desc">${desc}</div>
        </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = "toastSlideDown 0.3s reverse forwards";
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-view').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));

    const tab = document.getElementById(`tab-${tabName}`);
    if (tab) tab.classList.add('active');

    const navBtn = document.getElementById(`nav-btn-${tabName}`);
    if (navBtn) navBtn.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

const grid = document.getElementById('productsGrid');

function renderProducts(items) {
    grid.innerHTML = '';
    items.forEach(p => {
        const rubPrice = Math.round(p.price * 92);
        const card = document.createElement('div');
        card.className = 'product-card glass-card';
        card.innerHTML = `
            <div class="card-seller" onclick="openSellerProfile('${p.seller}')">
                <div class="seller-info">
                    <img src="${p.avatar}" class="seller-avatar">
                    <span class="seller-name">@${p.seller}</span>
                    <span class="seller-badge">✓</span>
                </div>
                <div style="font-size: 11px; color: #FFB300;">★ ${p.rating}</div>
            </div>
            <div class="card-img-wrapper" onclick="openProductDetails('${p.id}')">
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
                        <div class="price-rub">~${rubPrice.toLocaleString()} ₽</div>
                    </div>
                </div>
                <button class="btn btn-primary" onclick="openProductDetails('${p.id}')">Заказать (Escrow)</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openSellerProfile(sellerKey) {
    const m = models[sellerKey] || {
        name: sellerKey,
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
        rating: 5.0, orders: 1, reviews: 1,
        bio: "Новая модель маркетплейса «НОШЕНО». Все вещи натурально ношены по запросу.",
        shoesSize: "37", height: "168 см"
    };

    const modal = document.getElementById('modalProfileContent');
    modal.innerHTML = `
        <div class="profile-cover"></div>
        <div class="profile-avatar-container">
            <img src="${m.avatar}" class="profile-avatar">
            <div>
                <h3 style="font-size: 17px;">@${m.name} <span style="color:#00E676; font-size:13px;">✓ 18+</span></h3>
                <span style="font-size: 11px; color: #6E6E85;">В сети ~5 мин назад</span>
            </div>
        </div>

        <div class="profile-stats-grid">
            <div><div class="stat-val">⭐ ${m.rating}</div><div class="stat-lbl">Рейтинг</div></div>
            <div><div class="stat-val">${m.orders}</div><div class="stat-lbl">Сделок</div></div>
            <div><div class="stat-val">~3 ч</div><div class="stat-lbl">Отправка</div></div>
        </div>

        <p style="font-size: 13px; color: #B5B5C8; line-height: 1.5; margin-bottom: 12px;">${m.bio}</p>

        <div style="font-size: 12px; color: #6E6E85; margin-bottom: 16px;">
            Параметры: <strong>Рост: ${m.height}</strong> • <strong>Обувь: ${m.shoesSize}</strong>
        </div>

        <button class="btn btn-primary" onclick="closeModal('profileModal'); switchTab('chat');">Написать в защищенный чат</button>
    `;
    openModal('profileModal');
}

const dlpPatterns = [
    /(?:\+7|8)[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}/,
    /\b\d{10,11}\b/,
    /@[\w\d_]{4,}/,
    /(?:t\.me|telegram|телеграм|телега|тг|whatsapp|ватсап|vk\.com|инста)/i,
    /https?:\/\/[^\s]+/
];

function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    const chatBox = document.getElementById('chatMessages');
    const isViolation = dlpPatterns.some(pattern => pattern.test(text));

    if (isViolation) {
        showToast("DLP Защита", "Попытка обмена внешними контактами заблокирована!", "danger");
        const errorMsg = document.createElement('div');
        errorMsg.style.cssText = "background: rgba(255,61,113,0.12); border: 1px solid #FF3D71; color: #FF3D71; padding: 10px 14px; border-radius: 12px; font-size: 11px; text-align: center;";
        errorMsg.innerText = "⚠️ Сообщение не доставлено. В целях твоей безопасности обмен контактами (Telegram, номера) запрещен.";
        chatBox.appendChild(errorMsg);
    } else {
        const msg = document.createElement('div');
        msg.className = 'msg outgoing';
        msg.innerHTML = `${text} <span class="msg-time">Только что</span>`;
        chatBox.appendChild(msg);

        simulateSellerReply();
    }

    input.value = '';
    chatBox.scrollTop = chatBox.scrollHeight;
}

function simulateSellerReply() {
    const indicator = document.getElementById('typingIndicator');
    const chatBox = document.getElementById('chatMessages');

    setTimeout(() => {
        indicator.style.display = 'flex';
        chatBox.scrollTop = chatBox.scrollHeight;
    }, 600);

    setTimeout(() => {
        indicator.style.display = 'none';
        const replies = [
            "Договорились, сделаю всё идеально по твоим пожеланиям! 🌸",
            "Упакую в двойной вакуум, запах сохранится на 100%! Скоро пришлю трек-номер.",
            "Да, надену их прямо сегодня перед спортзалом! ❤️"
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];

        const replyMsg = document.createElement('div');
        replyMsg.className = 'msg incoming';
        replyMsg.innerHTML = `${randomReply} <span class="msg-time">Только что</span>`;
        chatBox.appendChild(replyMsg);
        chatBox.scrollTop = chatBox.scrollHeight;
        showToast("Новое сообщение", "@Alina_Sweet ответила в чате", "info");
    }, 2400);
}

document.getElementById('chatInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

function unlockMedia() {
    if (userBalance < 3.00) {
        showToast("Ошибка баланса", "Недостаточно USDT для открытия пруфа!", "danger");
        return;
    }
    userBalance -= 3.00;
    updateBalanceDisplay();

    document.querySelector('.ppv-blur-box').style.display = 'none';
    const img = document.getElementById('ppvImage');
    img.style.display = 'block';
    showToast("Успешно", "Фото-пруф разблокирован за 3 USDT!", "success");
}

let totalSeconds = 48 * 3600 - 1;

function updateTimer() {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const timerEl = document.getElementById('escrowLiveTimer');
    if (timerEl) {
        timerEl.innerText = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    if (totalSeconds > 0) totalSeconds--;
}
setInterval(updateTimer, 1000);

function updateBalanceDisplay() {
    localStorage.setItem('nosheno_balance', userBalance.toString());
    document.getElementById('topWalletBalance').innerText = userBalance.toFixed(2) + ' USDT';
    document.getElementById('modalWalletBalance').innerText = userBalance.toFixed(2) + ' USDT';
}

function topUpBalance(amount) {
    userBalance += amount;
    updateBalanceDisplay();
    showToast("Кошелек", `Баланс пополнен на +${amount} USDT!`, "success");
}

function copyTrack() {
    navigator.clipboard.writeText("1498230194");
    showToast("Скопировано", "Трек-номер СДЭК скопирован в буфер!", "info");
}

function confirmDelivery() {
    showToast("Сделка завершена", "Средства переведены продавцу! Спасибо за заказ.", "success");
    document.querySelector('.badge-status-pulse').innerText = 'Завершено';
    document.querySelector('.badge-status-pulse').style.borderColor = '#00E676';
    document.querySelector('.badge-status-pulse').style.color = '#00E676';
    document.querySelector('.badge-status-pulse').style.background = 'rgba(0, 230, 118, 0.1)';
}

function submitDispute() {
    closeModal('disputeModal');
    showToast("Арбитраж открыт", "Таймер заморожен. Модератор подключен к сделке.", "danger");
}

function openProductDetails(id) {
    const p = products.find(x => x.id.toString() === id.toString());
    const details = document.getElementById('modalProductDetails');
    details.innerHTML = `
        <h3 style="font-size: 18px; margin-bottom: 6px;">${p.title}</h3>
        <p style="color: #6E6E85; font-size: 13px; margin-bottom: 16px;">Продавец: @${p.seller} (Escrow Защита)</p>
        
        <div class="custom-option" onclick="toggleCheckbox('optProof', ${p.price})">
            <label><input type="checkbox" id="optProof" onchange="calcTotal(${p.price})"> Видео упаковки</label>
            <span style="color: #FF2E63; font-weight:700;">+15 USDT</span>
        </div>
        <div class="custom-option" onclick="toggleCheckbox('optPerfume', ${p.price})">
            <label><input type="checkbox" id="optPerfume" onchange="calcTotal(${p.price})"> Любимые духи</label>
            <span style="color: #FF2E63; font-weight:700;">+5 USDT</span>
        </div>
        <div class="custom-option" onclick="toggleCheckbox('optExtraDay', ${p.price})">
            <label><input type="checkbox" id="optExtraDay" onchange="calcTotal(${p.price})"> +1 день носки</label>
            <span style="color: #FF2E63; font-weight:700;">+10 USDT</span>
        </div>

        <div style="margin: 18px 0; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 14px; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 13px; color: #B5B5C8;">К заморозке в Escrow:</span>
            <span id="totalPriceDisplay" style="font-size: 22px; font-weight: 800; color: #FF2E63;">${p.price.toFixed(2)} USDT</span>
        </div>

        <button class="btn btn-primary" onclick="createEscrowOrder(${p.price})">Заморозить в Escrow и заказать</button>
    `;
    openModal('productModal');
}

function toggleCheckbox(id, basePrice) {
    const cb = document.getElementById(id);
    if (event.target !== cb) {
        cb.checked = !cb.checked;
        calcTotal(basePrice);
    }
}

function calcTotal(basePrice) {
    let total = basePrice;
    if (document.getElementById('optProof')?.checked) total += 15;
    if (document.getElementById('optPerfume')?.checked) total += 5;
    if (document.getElementById('optExtraDay')?.checked) total += 10;
    document.getElementById('totalPriceDisplay').innerText = total.toFixed(2) + ' USDT';
}

function createEscrowOrder() {
    closeModal('productModal');
    switchTab('deals');
    showToast("Заказ оформлен", "Деньги заморожены в Escrow. Посылка ожидает отправки.", "success");
}

document.querySelectorAll('.category-chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.category-chip').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const cat = e.target.dataset.category;
        renderProducts(cat === 'all' ? products : products.filter(p => p.category === cat));
    });
});

document.getElementById('searchInput').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    renderProducts(products.filter(p => 
        p.title.toLowerCase().includes(val) || 
        p.tags.some(t => t.toLowerCase().includes(val)) ||
        p.seller.toLowerCase().includes(val)
    ));
});

function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }
function openDisputeModal() { openModal('disputeModal'); }

updateBalanceDisplay();
renderProducts(products);
```
