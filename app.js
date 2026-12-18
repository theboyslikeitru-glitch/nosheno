const DEFAULT_PRODUCTS = [
  {
    id: 1,
    title: "Кружевные стринги после утренней тренировки",
    category: "panties",
    wearDays: 2,
    fabric: "Шелк и кружево",
    scent: "Стойкий",
    price: 45,
    seller: "Alina_Fitness",
    sport: true,
    natural: true,
    photoProcess: true,
    img: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80",
    ppvImg: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    title: "Белые хлопковые носочки после кардио",
    category: "socks",
    wearDays: 3,
    fabric: "100% органический хлопок",
    scent: "Максимальный",
    price: 30,
    seller: "Kira_Cute",
    sport: true,
    natural: true,
    photoProcess: false,
    img: "https://images.unsplash.com/photo-1582966772680-860e372bb558?auto=format&fit=crop&w=600&q=80",
    ppvImg: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    title: "Черные капроновые чулки с кружевным поясом",
    category: "stockings",
    wearDays: 1,
    fabric: "Нейлон 20 DEN",
    scent: "Легкий",
    price: 55,
    seller: "Vika_Model",
    sport: false,
    natural: false,
    photoProcess: true,
    img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80",
    ppvImg: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    title: "Атласное полупрозрачное боди",
    category: "bodysuit",
    wearDays: 2,
    fabric: "Атлас и сетка",
    scent: "Умеренный",
    price: 80,
    seller: "Elena_Secret",
    sport: false,
    natural: true,
    photoProcess: true,
    img: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&q=80",
    ppvImg: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80"
  }
];

const SELLERS_INFO = {
  "Alina_Fitness": { name: "Alina_Fitness", bio: "Фитнес-тренер. Спортивная носка 2–3 дня. Стерильная вакуумная запайка перед отправкой.", deals: 34, rating: 4.9 },
  "Kira_Cute": { name: "Kira_Cute", bio: "Студентка. Кардио тренировки, натуральные ароматы без химического парфюма.", deals: 21, rating: 5.0 },
  "Vika_Model": { name: "Vika_Model", bio: "Фотомодель. Чулки и белье для съемок. Полная анонимность через постаматы.", deals: 48, rating: 4.8 },
  "Elena_Secret": { name: "Elena_Secret", bio: "Премиальное кружевное белье, шелк и атлас. Двойной вакуум с контролем свежести.", deals: 19, rating: 4.95 }
};

const DEFAULT_REVIEWS = {
  "Alina_Fitness": [
    { id: 1, author: "Аноним #8192", rating: 5, text: "Двойной вакуум, вещь очень свежая и аромат насыщенный. Доехало за 2 дня в СДЭК.", date: "12 дек. 2026" },
    { id: 2, author: "Аноним #3401", rating: 5, text: "Полное соответствие фото в PPV! Буду заказывать еще у этого продавца.", date: "06 дек. 2026" }
  ],
  "Kira_Cute": [
    { id: 3, author: "Аноним #1102", rating: 5, text: "Носочки супер, хлопок мягкий, запах стойкий и абсолютно натуральный.", date: "09 дек. 2026" }
  ],
  "Vika_Model": [
    { id: 4, author: "Аноним #9940", rating: 5, text: "Чулки отличные, продавец быстро передала посылку в постамат. Рекомендую!", date: "03 дек. 2026" }
  ],
  "Elena_Secret": [
    { id: 5, author: "Аноним #7721", rating: 5, text: "Атласное боди шикарное, очень приятный тонкий аромат. Упаковано на совесть.", date: "29 нояб. 2026" }
  ]
};

let balance = parseFloat(localStorage.getItem("nosheno_balance")) || 50.0;
let products = JSON.parse(localStorage.getItem("nosheno_products")) || DEFAULT_PRODUCTS;
let wishlist = JSON.parse(localStorage.getItem("nosheno_wishlist")) || [];
let deals = JSON.parse(localStorage.getItem("nosheno_deals")) || [];
let transactions = JSON.parse(localStorage.getItem("nosheno_txs")) || [
  { id: 1, type: "Стартовый баланс", amount: "+50.00 USDT", date: "Декабрь 2026", isPositive: true }
];
let reviews = JSON.parse(localStorage.getItem("nosheno_reviews")) || DEFAULT_REVIEWS;

let currentLot = null;
let activeCategory = "all";
let uploadedCompressedPhoto = null;
let activeDepositNetwork = "TON";
let activeWithdrawNetwork = "TON";
let currentReviewRating = 5;
let currentReviewDealId = null;

const DLP_REGEX = /(?:\+7|8)[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}|@[\w\d_]{4,}|(?:t\.me|telegram|телеграм|телега|тг|whatsapp|ватсап|vk\.com|инста)|https?:\/\/[^\s]+/i;

function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function updateBalanceUI() {
  localStorage.setItem("nosheno_balance", balance.toFixed(2));
  document.getElementById("headerBalance").innerText = `${balance.toFixed(2)} USDT`;
  document.getElementById("walletBalanceVal").innerText = `${balance.toFixed(2)} USDT`;
}

function saveTransactions() {
  localStorage.setItem("nosheno_txs", JSON.stringify(transactions));
  renderTransactions();
}

function addTransaction(type, amountNum, isPositive) {
  const tx = {
    id: Date.now(),
    type: type,
    amount: (isPositive ? "+" : "-") + Math.abs(amountNum).toFixed(2) + " USDT",
    date: new Date().toLocaleString("ru-RU", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" }),
    isPositive: isPositive
  };
  transactions.unshift(tx);
  saveTransactions();
}

function renderTransactions() {
  const list = document.getElementById("txHistoryList");
  if (!list) return;
  if (transactions.length === 0) {
    list.innerHTML = `<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:20px 0;">История операций пуста</div>`;
    return;
  }
  list.innerHTML = transactions.map(tx => `
    <div class="tx-item">
      <div class="tx-info">
        <span class="tx-type">${tx.type}</span>
        <span class="tx-date">${tx.date}</span>
      </div>
      <span class="tx-amount ${tx.isPositive ? 'positive' : 'negative'}">${tx.amount}</span>
    </div>
  `).join("");
}

function updateBadges() {
  const wishCount = document.getElementById("wishlistCount");
  const dealCount = document.getElementById("dealsCount");
  const chatCount = document.getElementById("chatCount");

  if (wishlist.length > 0) {
    wishCount.innerText = wishlist.length;
    wishCount.classList.remove("hidden");
  } else {
    wishCount.classList.add("hidden");
  }

  const activeDeals = deals.filter(d => d.status === "active").length;
  if (activeDeals > 0) {
    dealCount.innerText = activeDeals;
    dealCount.classList.remove("hidden");
  } else {
    dealCount.classList.add("hidden");
  }

  chatCount.classList.add("hidden");
}

function getSellerRating(sellerName) {
  const sellerReviews = reviews[sellerName] || [];
  if (sellerReviews.length === 0) return "5.0";
  const sum = sellerReviews.reduce((acc, r) => acc + r.rating, 0);
  return (sum / sellerReviews.length).toFixed(1);
}

function renderCatalog() {
  const grid = document.getElementById("catalogGrid");
  const catFilter = document.getElementById("filterCategory").value;
  const wearFilter = document.getElementById("filterWearDays").value;
  const sportFilter = document.getElementById("filterSport").checked;
  const naturalFilter = document.getElementById("filterNatural").checked;
  const photoFilter = document.getElementById("filterPhotoProcess").checked;
  const maxPrice = parseFloat(document.getElementById("filterPriceRange").value);
  const searchQuery = document.getElementById("searchInput").value.toLowerCase().trim();

  const filtered = products.filter(p => {
    if (activeCategory !== "all" && p.category !== activeCategory) return false;
    if (catFilter !== "all" && p.category !== catFilter) return false;
    if (wearFilter !== "all" && p.wearDays < parseInt(wearFilter)) return false;
    if (sportFilter && !p.sport) return false;
    if (naturalFilter && !p.natural) return false;
    if (photoFilter && !p.photoProcess) return false;
    if (p.price > maxPrice) return false;
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery)) return false;
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding: 48px; color: var(--text-secondary);">Лотов по заданным параметрам не найдено</div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const isWished = wishlist.includes(p.id);
    const rating = getSellerRating(p.seller);
    return `
      <div class="lot-card" data-id="${p.id}">
        <div class="card-img-wrapper">
          <img class="card-img" src="${p.img}" alt="${p.title}">
          <span class="card-badge-wear">⏳ ${p.wearDays} дн. носки</span>
          <button class="card-wish-btn ${isWished ? 'active' : ''}" data-wishid="${p.id}">♥</button>
        </div>
        <div class="card-body">
          <div class="card-title">${p.title}</div>
          <div class="card-seller-row">
            <span>Модель:</span>
            <span class="card-seller-link" data-sellername="${p.seller}">${p.seller} (★ ${rating})</span>
          </div>
          <div class="card-tags">
            <span class="tag-badge">🌸 ${p.scent}</span>
            <span class="tag-badge">🧵 ${p.fabric}</span>
          </div>
          <div class="card-footer">
            <span class="card-price">${p.price} USDT</span>
            <button class="card-btn-buy" data-buyid="${p.id}">Купить</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  document.querySelectorAll(".card-seller-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.stopPropagation();
      openSellerProfile(link.dataset.sellername);
    });
  });

  document.querySelectorAll(".card-wish-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWishlist(parseInt(btn.dataset.wishid));
    });
  });

  document.querySelectorAll(".card-btn-buy").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openLotDetails(parseInt(btn.dataset.buyid));
    });
  });

  document.querySelectorAll(".lot-card").forEach(card => {
    card.addEventListener("click", () => {
      openLotDetails(parseInt(card.dataset.id));
    });
  });
}

function toggleWishlist(id) {
  const index = wishlist.indexOf(id);
  if (index > -1) {
    wishlist.splice(index, 1);
    showToast("Удалено из избранного");
  } else {
    wishlist.push(id);
    showToast("Добавлено в избранное");
  }
  localStorage.setItem("nosheno_wishlist", JSON.stringify(wishlist));
  updateBadges();
  renderCatalog();
}

function openLotDetails(id) {
  currentLot = products.find(p => p.id === id);
  if (!currentLot) return;

  document.getElementById("lotDetailImg").src = currentLot.img;
  document.getElementById("lotDetailTitle").innerText = currentLot.title;
  document.getElementById("lotDetailWear").innerText = `${currentLot.wearDays} дн.`;
  document.getElementById("lotDetailFabric").innerText = currentLot.fabric;
  document.getElementById("lotDetailScent").innerText = currentLot.scent;

  const rating = getSellerRating(currentLot.seller);
  const sellerBox = document.querySelector(".seller-rating-box");
  if (sellerBox) {
    sellerBox.innerHTML = `
      <div class="seller-box-left">
        <span>Продавец: <strong>${currentLot.seller}</strong> (★ ${rating})</span>
        <span class="verified-badge">✓ Проверен</span>
      </div>
      <span class="seller-open-hint">Профиль и отзывы ▶</span>
    `;
    sellerBox.onclick = () => openSellerProfile(currentLot.seller);
  }

  const ppvImg = document.getElementById("ppvBlurredImg");
  const ppvLock = document.getElementById("ppvLockOverlay");
  ppvImg.src = currentLot.ppvImg;
  ppvImg.classList.remove("unlocked");
  ppvLock.classList.remove("hidden");

  document.getElementById("shippingAddressInput").value = "";
  document.getElementById("modalLotDetails").classList.add("active");
}

function handlePPVUnlock() {
  if (balance < 5.0) {
    showToast("Недостаточно средств! Пополните баланс (нужно 5 USDT)");
    return;
  }
  balance -= 5.0;
  updateBalanceUI();
  addTransaction("PPV Разблокировка", 5.0, false);

  const ppvImg = document.getElementById("ppvBlurredImg");
  const ppvLock = document.getElementById("ppvLockOverlay");
  ppvImg.classList.add("unlocked");
  ppvLock.classList.add("hidden");
  showToast("PPV эксклюзив разблокирован (-5 USDT)");
}

function handleEscrowBuy() {
  if (!currentLot) return;
  const address = document.getElementById("shippingAddressInput").value.trim();
  if (!address) {
    showToast("Укажите адрес или код постамата для доставки!");
    return;
  }
  if (balance < currentLot.price) {
    showToast(`Недостаточно средств. Цена: ${currentLot.price} USDT. Пополните баланс.`);
    return;
  }

  balance -= currentLot.price;
  updateBalanceUI();
  addTransaction(`Покупка Escrow: ${currentLot.title.slice(0, 18)}...`, currentLot.price, false);

  const newDeal = {
    id: Date.now(),
    lotTitle: currentLot.title,
    seller: currentLot.seller,
    price: currentLot.price,
    address: address,
    status: "active",
    hasReview: false,
    date: new Date().toLocaleDateString("ru-RU")
  };

  deals.unshift(newDeal);
  localStorage.setItem("nosheno_deals", JSON.stringify(deals));
  updateBadges();
  document.getElementById("modalLotDetails").classList.remove("active");
  showToast(`Сделка #${newDeal.id.toString().slice(-4)} оформлена! Средства заблокированы в Escrow.`);
}

function renderEscrowDeals() {
  const container = document.getElementById("escrowDealsContainer");
  if (deals.length === 0) {
    container.innerHTML = `<p style="text-align:center; color: var(--text-muted); padding: 24px;">Активных сделок нет</p>`;
    return;
  }

  container.innerHTML = deals.map(d => `
    <div class="escrow-deal-card">
      <div class="deal-header">
        <strong>Сделка #${d.id.toString().slice(-6)}</strong>
        <span class="deal-status ${d.status}">${d.status === 'active' ? 'В доставке' : 'Завершена'}</span>
      </div>
      <div style="font-size: 13px;">Товар: <strong>${d.lotTitle}</strong></div>
      <div style="font-size: 12px; color: var(--text-secondary);">Продавец: <strong>${d.seller}</strong> | Сумма: <strong>${d.price} USDT</strong></div>
      <div style="font-size: 12px; color: var(--text-secondary);">Пункт выдачи: ${d.address}</div>
      <div class="deal-actions-row">
        ${d.status === 'active' ? `<button class="deal-confirm-btn" data-dealid="${d.id}">Подтвердить получение посылки</button>` : ''}
        ${d.status === 'completed' && !d.hasReview ? `<button class="deal-review-btn" data-reviewdealid="${d.id}">★ Оставить отзыв</button>` : ''}
      </div>
    </div>
  `).join("");

  container.querySelectorAll(".deal-confirm-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      confirmDealReceived(parseInt(btn.dataset.dealid));
    });
  });

  container.querySelectorAll(".deal-review-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      openAddReviewModal(parseInt(btn.dataset.reviewdealid));
    });
  });
}

function confirmDealReceived(id) {
  const deal = deals.find(d => d.id === id);
  if (!deal) return;
  deal.status = "completed";
  localStorage.setItem("nosheno_deals", JSON.stringify(deals));
  updateBadges();
  renderEscrowDeals();
  showToast("Сделка закрыта. 15% комиссия сервиса удержана, средства переведены продавцу.");
}

function initSellerProfileModals() {
  if (!document.getElementById("modalSellerProfile")) {
    const profileModal = document.createElement("div");
    profileModal.className = "modal";
    profileModal.id = "modalSellerProfile";
    profileModal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-window modal-window-lg">
        <button class="modal-close" id="btnCloseSellerProfile">✕</button>
        <div class="seller-profile-header">
          <div class="seller-avatar-lg" id="sellerProfileAvatar">A</div>
          <div class="seller-profile-meta">
            <div class="seller-name-row">
              <span id="sellerProfileName"></span>
              <span class="verified-badge">✓ Проверен</span>
            </div>
            <div class="seller-bio" id="sellerProfileBio"></div>
          </div>
        </div>
        <div class="seller-stats-grid">
          <div class="seller-stat-box">
            <div class="seller-stat-val" id="sellerStatDeals">0</div>
            <div class="seller-stat-label">Успешных сделок</div>
          </div>
          <div class="seller-stat-box">
            <div class="seller-stat-val" id="sellerStatRating">★ 5.0</div>
            <div class="seller-stat-label">Средний рейтинг</div>
          </div>
          <div class="seller-stat-box">
            <div class="seller-stat-val">0%</div>
            <div class="seller-stat-label">Споров / Претензий</div>
          </div>
        </div>
        <div class="reviews-section-title">
          <span>Подтвержденные отзывы покупателей</span>
          <span style="font-size:12px; color:var(--text-muted);" id="sellerReviewsCount">0 отзывов</span>
        </div>
        <div class="reviews-list" id="sellerReviewsList"></div>
      </div>
    `;
    document.body.appendChild(profileModal);
    document.getElementById("btnCloseSellerProfile").onclick = () => profileModal.classList.remove("active");
  }

  if (!document.getElementById("modalAddReview")) {
    const reviewModal = document.createElement("div");
    reviewModal.className = "modal";
    reviewModal.id = "modalAddReview";
    reviewModal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-window">
        <button class="modal-close" id="btnCloseAddReview">✕</button>
        <div class="modal-title">Оставить отзыв о сделке</div>
        <div class="form-group">
          <label class="form-label">Ваша оценка</label>
          <div class="star-rating-select" id="starRatingSelect">
            <button class="star-btn active" data-rating="1">★</button>
            <button class="star-btn active" data-rating="2">★</button>
            <button class="star-btn active" data-rating="3">★</button>
            <button class="star-btn active" data-rating="4">★</button>
            <button class="star-btn active" data-rating="5">★</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Текст отзыва</label>
          <textarea class="form-textarea" id="reviewTextInput" placeholder="Опишите состояние вещи, запах и качество вакуумной упаковки..."></textarea>
        </div>
        <button class="form-submit-btn" id="btnSubmitReview">Опубликовать отзыв</button>
      </div>
    `;
    document.body.appendChild(reviewModal);
    document.getElementById("btnCloseAddReview").onclick = () => reviewModal.classList.remove("active");

    const starBtns = reviewModal.querySelectorAll(".star-btn");
    starBtns.forEach(btn => {
      btn.onclick = () => {
        currentReviewRating = parseInt(btn.dataset.rating);
        starBtns.forEach((b, idx) => {
          if (idx < currentReviewRating) {
            b.classList.add("active");
          } else {
            b.classList.remove("active");
          }
        });
      };
    });

    document.getElementById("btnSubmitReview").onclick = submitReview;
  }
}

function openSellerProfile(sellerName) {
  initSellerProfileModals();
  const modal = document.getElementById("modalSellerProfile");
  const info = SELLERS_INFO[sellerName] || {
    name: sellerName,
    bio: "Проверенный участник P2P маркета. Анонимные отправки через постаматы и СДЭК.",
    deals: 12,
    rating: 5.0
  };

  document.getElementById("sellerProfileAvatar").innerText = sellerName.charAt(0).toUpperCase();
  document.getElementById("sellerProfileName").innerText = sellerName;
  document.getElementById("sellerProfileBio").innerText = info.bio;
  document.getElementById("sellerStatDeals").innerText = info.deals;
  document.getElementById("sellerStatRating").innerText = `★ ${getSellerRating(sellerName)}`;

  const sellerReviews = reviews[sellerName] || [];
  document.getElementById("sellerReviewsCount").innerText = `${sellerReviews.length} отзывов`;

  const list = document.getElementById("sellerReviewsList");
  if (sellerReviews.length === 0) {
    list.innerHTML = `<div style="text-align:center; color:var(--text-muted); font-size:13px; padding:20px 0;">У данного продавца пока нет отзывов</div>`;
  } else {
    list.innerHTML = sellerReviews.map(r => `
      <div class="review-card">
        <div class="review-header">
          <span class="review-author">${r.author}</span>
          <span class="review-stars">${"★".repeat(r.rating)}</span>
        </div>
        <div class="review-text">${r.text}</div>
        <div class="review-date">${r.date}</div>
      </div>
    `).join("");
  }

  modal.classList.add("active");
}

function openAddReviewModal(dealId) {
  initSellerProfileModals();
  currentReviewDealId = dealId;
  currentReviewRating = 5;
  document.getElementById("reviewTextInput").value = "";
  const starBtns = document.querySelectorAll("#starRatingSelect .star-btn");
  starBtns.forEach(b => b.classList.add("active"));
  document.getElementById("modalAddReview").classList.add("active");
}

function submitReview() {
  const text = document.getElementById("reviewTextInput").value.trim();
  if (!text) {
    showToast("Напишите текст отзыва!");
    return;
  }

  const deal = deals.find(d => d.id === currentReviewDealId);
  if (!deal) return;

  if (!reviews[deal.seller]) {
    reviews[deal.seller] = [];
  }

  const newReview = {
    id: Date.now(),
    author: `Покупатель #${Math.floor(1000 + Math.random() * 9000)}`,
    rating: currentReviewRating,
    text: text,
    date: new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" })
  };

  reviews[deal.seller].unshift(newReview);
  localStorage.setItem("nosheno_reviews", JSON.stringify(reviews));

  deal.hasReview = true;
  localStorage.setItem("nosheno_deals", JSON.stringify(deals));

  document.getElementById("modalAddReview").classList.remove("active");
  renderEscrowDeals();
  renderCatalog();
  showToast("Отзыв успешно опубликован и добавлен в рейтинг продавца!");
}

function compressImage(file, callback) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const maxWidth = 800;
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
      callback(dataUrl);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function handleCreateLot() {
  const title = document.getElementById("newLotTitle").value.trim();
  const category = document.getElementById("newLotCategory").value;
  const wearDays = parseInt(document.getElementById("newLotWearDays").value) || 1;
  const fabric = document.getElementById("newLotFabric").value.trim() || "Хлопок";
  const scent = document.getElementById("newLotScent").value;
  const price = parseFloat(document.getElementById("newLotPrice").value) || 20;

  if (!title) {
    showToast("Введите заголовок объявления");
    return;
  }

  const newLot = {
    id: Date.now(),
    title: title,
    category: category,
    wearDays: wearDays,
    fabric: fabric,
    scent: scent,
    price: price,
    seller: "Вы (Продавец)",
    sport: false,
    natural: true,
    photoProcess: false,
    img: uploadedCompressedPhoto || "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80",
    ppvImg: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80"
  };

  products.unshift(newLot);
  localStorage.setItem("nosheno_products", JSON.stringify(products));
  renderCatalog();
  document.getElementById("modalCreateLot").classList.remove("active");
  showToast("Объявление успешно опубликовано!");
}

function setupWalletModal() {
  const modal = document.getElementById("modalWallet");
  const openWallet = () => {
    modal.classList.add("active");
    renderTransactions();
  };

  document.getElementById("balanceBtn").addEventListener("click", openWallet);
  document.getElementById("heroTopUpBtn").addEventListener("click", openWallet);
  document.getElementById("btnCloseWallet").addEventListener("click", () => modal.classList.remove("active"));

  document.querySelectorAll(".wallet-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".wallet-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".wallet-tab-content").forEach(c => c.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.dataset.tab;
      if (target === "deposit") document.getElementById("tabContentDeposit").classList.add("active");
      if (target === "withdraw") document.getElementById("tabContentWithdraw").classList.add("active");
      if (target === "history") document.getElementById("tabContentHistory").classList.add("active");
    });
  });

  document.querySelectorAll(".network-btn[data-network]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".network-btn[data-network]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeDepositNetwork = btn.dataset.network;
      const addrInput = document.getElementById("depositWalletAddress");
      const label = document.getElementById("depositAddressLabel");
      const memoBox = document.getElementById("memoBox");

      if (activeDepositNetwork === "TON") {
        addrInput.value = "EQBl3p5MvI8H-L9oYx8x4R9M9Y5m2T6a7k0w1Z_TON_DEMO";
        label.innerText = "Адрес кошелька (TON)";
        memoBox.classList.remove("hidden");
      } else {
        addrInput.value = "TYDzmGoA3iAnZ9v4E7m2T6a7k0w1Z_TRC20_DEMO";
        label.innerText = "Адрес кошелька (TRC-20)";
        memoBox.classList.add("hidden");
      }
    });
  });

  document.getElementById("btnCopyAddress").addEventListener("click", () => {
    const addr = document.getElementById("depositWalletAddress").value;
    navigator.clipboard.writeText(addr);
    showToast("Адрес кошелька скопирован в буфер!");
  });

  document.getElementById("btnSimulateDeposit").addEventListener("click", () => {
    balance += 50.0;
    updateBalanceUI();
    addTransaction(`Депозит USDT (${activeDepositNetwork})`, 50.0, true);
    showToast("Транзакция подтверждена блокчейном: +50.00 USDT!");
  });

  document.querySelectorAll(".network-btn[data-wnetwork]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".network-btn[data-wnetwork]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeWithdrawNetwork = btn.dataset.wnetwork;
    });
  });

  const amountInput = document.getElementById("withdrawAmountInput");
  amountInput.addEventListener("input", () => {
    const val = parseFloat(amountInput.value) || 0;
    const fee = val * 0.02;
    const total = Math.max(0, val - fee);
    document.getElementById("withdrawFeeVal").innerText = `${fee.toFixed(2)} USDT`;
    document.getElementById("withdrawTotalVal").innerText = `${total.toFixed(2)} USDT`;
  });

  document.getElementById("btnSubmitWithdrawal").addEventListener("click", () => {
    const addr = document.getElementById("withdrawAddressInput").value.trim();
    const amount = parseFloat(amountInput.value) || 0;

    if (!addr) {
      showToast("Укажите адрес кошелька для вывода!");
      return;
    }
    if (amount < 10) {
      showToast("Минимальная сумма вывода — 10 USDT");
      return;
    }
    if (amount > balance) {
      showToast("Недостаточно средств на балансе!");
      return;
    }

    balance -= amount;
    updateBalanceUI();
    addTransaction(`Заявка на вывод USDT (${activeWithdrawNetwork})`, amount, false);
    amountInput.value = "";
    document.getElementById("withdrawAddressInput").value = "";
    document.getElementById("withdrawFeeVal").innerText = "0.00 USDT";
    document.getElementById("withdrawTotalVal").innerText = "0.00 USDT";
    showToast(`Заявка на вывод ${amount.toFixed(2)} USDT принята в обработку`);
  });
}

function setupChatModal() {
  const chatModal = document.getElementById("modalChat");
  document.getElementById("btnChat").addEventListener("click", () => chatModal.classList.add("active"));
  document.getElementById("btnCloseChat").addEventListener("click", () => chatModal.classList.remove("active"));

  const chatInput = document.getElementById("chatInput");
  const sendBtn = document.getElementById("btnSendChat");
  const messagesBox = document.getElementById("chatMessages");

  const sendMessage = () => {
    const text = chatInput.value.trim();
    if (!text) return;

    if (DLP_REGEX.test(text)) {
      showToast("Безопасность: Передача контактов (ТГ, телефон, ссылки) строго запрещена!");
      return;
    }

    const buyerMsg = document.createElement("div");
    buyerMsg.className = "chat-bubble buyer";
    buyerMsg.innerText = text;
    messagesBox.appendChild(buyerMsg);
    chatInput.value = "";
    messagesBox.scrollTop = messagesBox.scrollHeight;

    setTimeout(() => {
      const sellerMsg = document.createElement("div");
      sellerMsg.className = "chat-bubble seller";
      sellerMsg.innerText = "Здравствуйте! Вещь упакована в стерильный вакуум и готова к анонимной отправке.";
      messagesBox.appendChild(sellerMsg);
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }, 1200);
  };

  sendBtn.addEventListener("click", sendMessage);
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

function setupEventListeners() {
  document.getElementById("btnUnlockPPV").addEventListener("click", handlePPVUnlock);
  document.getElementById("btnBuyEscrow").addEventListener("click", handleEscrowBuy);
  document.getElementById("btnCloseLotDetails").addEventListener("click", () => {
    document.getElementById("modalLotDetails").classList.remove("active");
  });

  const escrowModal = document.getElementById("modalEscrowDeal");
  document.getElementById("btnDeals").addEventListener("click", () => {
    renderEscrowDeals();
    escrowModal.classList.add("active");
  });
  document.getElementById("btnCloseEscrowDeal").addEventListener("click", () => escrowModal.classList.remove("active"));

  const createLotModal = document.getElementById("modalCreateLot");
  document.getElementById("btnOpenCreateLot").addEventListener("click", () => createLotModal.classList.add("active"));
  document.getElementById("btnCloseCreateLot").addEventListener("click", () => createLotModal.classList.remove("active"));
  document.getElementById("btnSubmitLot").addEventListener("click", handleCreateLot);

  const dropzone = document.getElementById("dropzonePhoto");
  const fileInput = document.getElementById("fileInputPhoto");
  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      compressImage(file, (compressedBase64) => {
        uploadedCompressedPhoto = compressedBase64;
        dropzone.innerText = "✓ Фото сжато и готово к публикации";
        dropzone.style.borderColor = "var(--status-success)";
      });
    }
  });

  document.querySelectorAll(".category-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".category-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      activeCategory = pill.dataset.category;
      renderCatalog();
    });
  });

  document.getElementById("filterCategory").addEventListener("change", renderCatalog);
  document.getElementById("filterWearDays").addEventListener("change", renderCatalog);
  document.getElementById("filterSport").addEventListener("change", renderCatalog);
  document.getElementById("filterNatural").addEventListener("change", renderCatalog);
  document.getElementById("filterPhotoProcess").addEventListener("change", renderCatalog);

  const priceSlider = document.getElementById("filterPriceRange");
  const priceVal = document.getElementById("priceRangeValue");
  priceSlider.addEventListener("input", () => {
    priceVal.innerText = `${priceSlider.value} USDT`;
    renderCatalog();
  });

  document.getElementById("btnResetFilters").addEventListener("click", () => {
    document.getElementById("filterCategory").value = "all";
    document.getElementById("filterWearDays").value = "all";
    document.getElementById("filterSport").checked = false;
    document.getElementById("filterNatural").checked = false;
    document.getElementById("filterPhotoProcess").checked = false;
    priceSlider.value = 300;
    priceVal.innerText = "300 USDT";
    activeCategory = "all";
    document.querySelectorAll(".category-pill").forEach(p => p.classList.remove("active"));
    document.querySelector(".category-pill[data-category='all']").classList.add("active");
    renderCatalog();
  });

  document.getElementById("searchInput").addEventListener("input", renderCatalog);

  const sidebar = document.getElementById("sidebar");
  document.getElementById("btnToggleSidebar").addEventListener("click", () => {
    sidebar.classList.toggle("hidden");
  });

  setupWalletModal();
  setupChatModal();
  initSellerProfileModals();
}

document.addEventListener("DOMContentLoaded", () => {
  updateBalanceUI();
  updateBadges();
  renderCatalog();
  renderTransactions();
  setupEventListeners();
});
