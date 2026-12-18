const INITIAL_PRODUCTS = [
    {
        id: 1,
        title: "Шелковые стринги после 48ч носки",
        category: "panties",
        days: 2,
        price: 45,
        sport: true,
        perfume: false,
        seller: "Alina_K",
        verified: true,
        image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        title: "Белые хлопковые носочки с пробежки",
        category: "socks",
        days: 1,
        price: 25,
        sport: true,
        perfume: false,
        seller: "Fitness_Eva",
        verified: true,
        image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        title: "Капроновые чулки 20 DEN (3 дня)",
        category: "stockings",
        days: 3,
        price: 60,
        sport: false,
        perfume: true,
        seller: "Mistress_V",
        verified: true,
        image: "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        title: "Атласное кружевное боди (интенсив)",
        category: "bodysuit",
        days: 2,
        price: 85,
        sport: false,
        perfume: false,
        seller: "Diana_Wild",
        verified: false,
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80"
    }
];

let products = JSON.parse(localStorage.getItem('nosheno_products')) || INITIAL_PRODUCTS;
let wishlist = JSON.parse(localStorage.getItem('nosheno_wishlist')) || [];
let userBalance = parseFloat(localStorage.getItem('nosheno_balance')) || 120.00;
let compressedUploadedImage = null;

const catalogGrid = document.getElementById('catalogGrid');
const userBalanceDisplay = document.getElementById('userBalanceDisplay');
const toastBox = document.getElementById('toastBox');
const toastMessage = document.getElementById('toastMessage');

const chatBadge = document.getElementById('chatBadge');
const dealsBadge = document.getElementById('dealsBadge');

function updateBalanceDisplay() {
    userBalanceDisplay.textContent = `${userBalance.toFixed(2)} USDT`;
    localStorage.setItem('nosheno_balance', userBalance.toString());
}

function showToast(msg) {
    toastMessage.textContent = msg;
    toastBox.classList.add('visible');
    setTimeout(() => {
        toastBox.classList.remove('visible');
    }, 3000);
}

function compressImage(file, callback) {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = function(e) {
        const img = new Image();
        img.src = e.target.result;
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 600;
            const scaleSize = MAX_WIDTH / img.width;
            canvas.width = MAX_WIDTH;
            canvas.height = img.height * scaleSize;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
            callback(compressedDataUrl);
        };
    };
}

function renderCatalog(items) {
    catalogGrid.innerHTML = '';
    if (items.length === 0) {
        catalogGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px;">Лоты по выбранным фильтрам не найдены</div>';
        return;
    }

    items.forEach((item, index) => {
        const isWishlisted = wishlist.includes(item.id);
        const card = document.createElement('div');
        card.className = 'card stagger-in';
        card.style.animationDelay = `${index * 0.05}s`;

        card.innerHTML = `
            <div class="card-media-wrapper">
                <img src="${item.image}" alt="${item.title}" class="card-img" loading="lazy">
                <button class="card-wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${item.id}">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                </button>
                <div class="card-badge-days">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    ${item.days} дня носки
                </div>
            </div>
            <div class="card-content">
                <div class="seller-info">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${item.seller}" class="seller-avatar">
                    <span class="seller-name">@${item.seller}</span>
                    ${item.verified ? '<svg class="seller-verified" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>' : ''}
                </div>
                <div class="card-title">${item.title}</div>
                <div class="card-tags">
                    ${item.sport ? '<span class="card-tag">Тренировка</span>' : ''}
                    ${!item.perfume ? '<span class="card-tag">Без духов</span>' : '<span class="card-tag">Парфюм</span>'}
                    <span class="card-tag">Вакуум</span>
                </div>
                <div class="card-footer">
                    <div>
                        <span class="price-crypto">${item.price} USDT</span>
                        <span class="price-fiat">~${item.price * 95}₽</span>
                    </div>
                    <button class="btn-card-action btn-buy-lot" data-id="${item.id}" data-price="${item.price}">Купить</button>
                </div>
            </div>
        `;
        catalogGrid.appendChild(card);
    });
}

function applyFilters() {
    const category = document.getElementById('filterCategory').value;
    const wearDays = document.getElementById('filterWearDuration').value;
    const isSport = document.getElementById('filterSport').checked;
    const isPerfume = document.getElementById('filterPerfume').checked;
    const maxPrice = parseFloat(document.getElementById('filterPriceRange').value);
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();

    const filtered = products.filter(item => {
        if (category !== 'all' && item.category !== category) return false;
        if (wearDays !== 'all' && item.days < parseInt(wearDays)) return false;
        if (isSport && !item.sport) return false;
        if (isPerfume && item.perfume) return false;
        if (item.price > maxPrice) return false;
        if (searchQuery && !item.title.toLowerCase().includes(searchQuery)) return false;
        return true;
    });

    renderCatalog(filtered);
}

catalogGrid.addEventListener('click', (e) => {
    const wishlistBtn = e.target.closest('.card-wishlist-btn');
    if (wishlistBtn) {
        const id = parseInt(wishlistBtn.dataset.id);
        if (wishlist.includes(id)) {
            wishlist = wishlist.filter(item => item !== id);
            showToast('Удалено из избранного');
        } else {
            wishlist.push(id);
            showToast('Добавлено в избранное');
        }
        localStorage.setItem('nosheno_wishlist', JSON.stringify(wishlist));
        applyFilters();
        return;
    }

    const buyBtn = e.target.closest('.btn-buy-lot');
    if (buyBtn) {
        const price = parseFloat(buyBtn.dataset.price);
        if (userBalance < price) {
            showToast('Недостаточно средств. Пополните баланс');
            return;
        }
        userBalance -= price;
        updateBalanceDisplay();
        document.getElementById('modalEscrowDeal').classList.add('active');
        dealsBadge.textContent = '1';
        dealsBadge.classList.remove('hidden');
        showToast('Сделка открыта! Средства заблокированы в Escrow');
    }
});

const sidebar = document.getElementById('sidebarFilters');
document.getElementById('btnToggleSidebar').addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
});

document.getElementById('filterPriceRange').addEventListener('input', (e) => {
    document.getElementById('priceRangeValue').textContent = `${e.target.value} USDT`;
    applyFilters();
});

document.getElementById('filterCategory').addEventListener('change', applyFilters);
document.getElementById('filterWearDuration').addEventListener('change', applyFilters);
document.getElementById('filterSport').addEventListener('change', applyFilters);
document.getElementById('filterPerfume').addEventListener('change', applyFilters);
document.getElementById('searchInput').addEventListener('input', applyFilters);

document.getElementById('btnResetFilters').addEventListener('click', () => {
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('filterWearDuration').value = 'all';
    document.getElementById('filterSport').checked = false;
    document.getElementById('filterPerfume').checked = false;
    document.getElementById('filterPriceRange').value = 300;
    document.getElementById('priceRangeValue').textContent = '300 USDT';
    document.getElementById('searchInput').value = '';
    applyFilters();
    showToast('Фильтры сброшены');
});

document.querySelectorAll('.pill-item').forEach(pill => {
    pill.addEventListener('click', () => {
        document.querySelectorAll('.pill-item').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        document.getElementById('filterCategory').value = pill.dataset.category;
        applyFilters();
    });
});

const modalCreateLot = document.getElementById('modalCreateLot');
document.getElementById('btnOpenCreateLot').addEventListener('click', () => {
    modalCreateLot.classList.add('active');
});
document.getElementById('btnCloseCreateModal').addEventListener('click', () => {
    modalCreateLot.classList.remove('active');
});

const dropzone = document.getElementById('dropzonePhoto');
const fileInput = document.getElementById('lotFileInput');
dropzone.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        document.getElementById('dropzoneText').textContent = 'Сжатие изображения...';
        compressImage(file, (dataUrl) => {
            compressedUploadedImage = dataUrl;
            document.getElementById('dropzoneText').textContent = 'Фото загружено и оптимизировано!';
        });
    }
});

document.getElementById('formCreateLot').addEventListener('submit', (e) => {
    e.preventDefault();
    const newLot = {
        id: Date.now(),
        title: document.getElementById('lotTitle').value,
        category: document.getElementById('lotCategory').value,
        days: parseInt(document.getElementById('lotDays').value),
        price: parseFloat(document.getElementById('lotPrice').value),
        sport: false,
        perfume: false,
        seller: "My_Profile",
        verified: true,
        image: compressedUploadedImage || "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80"
    };

    products.unshift(newLot);
    localStorage.setItem('nosheno_products', JSON.stringify(products));
    modalCreateLot.classList.remove('active');
    e.target.reset();
    compressedUploadedImage = null;
    document.getElementById('dropzoneText').textContent = 'Нажмите для выбора фото (сжатие на лету)';
    applyFilters();
    showToast('Объявление успешно размещено!');
});

const modalChat = document.getElementById('modalChat');
document.getElementById('btnChat').addEventListener('click', () => {
    modalChat.classList.add('active');
    chatBadge.classList.add('hidden');
    chatBadge.textContent = '0';
});
document.getElementById('btnCloseChatModal').addEventListener('click', () => {
    modalChat.classList.remove('active');
});

const modalEscrow = document.getElementById('modalEscrowDeal');
document.getElementById('btnDeals').addEventListener('click', () => {
    modalEscrow.classList.add('active');
    dealsBadge.classList.add('hidden');
    dealsBadge.textContent = '0';
});
document.getElementById('btnCloseEscrowModal').addEventListener('click', () => {
    modalEscrow.classList.remove('active');
});

document.getElementById('btnConfirmReceipt').addEventListener('click', () => {
    modalEscrow.classList.remove('active');
    showToast('Сделка закрыта. Деньги выплачены продавцу!');
});

const DLP_REGEX = /(?:\+7|8)[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}|@[\w\d_]{4,}|(?:t\.me|telegram|телеграм|телега|тг|whatsapp|ватсап|vk\.com|инста)|https?:\/\/[^\s]+/i;

document.getElementById('btnSendChatMessage').addEventListener('click', () => {
    const input = document.getElementById('chatInputText');
    const text = input.value.trim();
    if (!text) return;

    if (DLP_REGEX.test(text)) {
        showToast('DLP Защита: передача контактов и ссылок запрещена!');
        return;
    }

    const box = document.getElementById('chatMessagesBox');
    const msgEl = document.createElement('div');
    msgEl.className = 'chat-msg outgoing';
    msgEl.textContent = text;
    box.appendChild(msgEl);
    input.value = '';
    box.scrollTop = box.scrollHeight;
});

document.getElementById('btnTopUpBalance').addEventListener('click', () => {
    userBalance += 50.00;
    updateBalanceDisplay();
    showToast('Тестовый баланс пополнен на +50 USDT');
});

updateBalanceDisplay();
renderCatalog(products);
