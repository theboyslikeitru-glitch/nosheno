const DEFAULT_PRODUCTS = [
  {
    id: 1,
    title: "Кружевные стринги после утренней тренировки",
    category: "panties",
    wearDays: 2,
    fabric: "Шелк и кружево",
    scent: "Стойкий",
    price: 45,
    seller: "Alina_Fitness (★ 4.9)",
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
    seller: "Kira_Cute (★ 5.0)",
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
    seller: "Vika_Model (★ 4.8)",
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
    seller: "Elena_Secret (★ 4.95)",
    sport: false,
    natural: true,
    photoProcess: true,
    img: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&q=80",
    ppvImg: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80"
  }
];

let balance = parseFloat(localStorage.getItem("nosheno_balance")) || 50.0;
let products = JSON.parse(localStorage.getItem("nosheno_products")) || DEFAULT_PRODUCTS;
let wishlist = JSON.parse(localStorage.getItem("nosheno_wishlist")) || [];
let deals = JSON.parse(localStorage.getItem("nosheno_deals")) || [];
let transactions = JSON.parse(localStorage.getItem("nosheno_txs")) || [
  { id: 1, type: "Стартовый баланс", amount: "+50.00 USDT", date: "Декабрь 2026", isPositive: true }
];

let currentLot = null;
let activeCategory = "all";
let uploadedCompressedPhoto = null;
let activeDepositNetwork = "TON";
let activeWithdrawNetwork = "TON";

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
    return `
      <div class="lot-card" data-id="${p.id}">
        <div class="card-img-wrapper">
          <img class="card-img" src="${p.img}" alt="${p.title}">
          <span class="card-badge-wear">⏳ ${p.wearDays} дн. носки</span>
          <button class="card-wish-btn ${isWished ? 'active' : ''}" data-wishid="${p.id}">♥</button>
        </div>
        <div class="card-body">
          <div class="card-title">${p.title}</div>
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

  document.querySelectorAll(".card-wish-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.wishid);
      toggleWishlist(id);
    });
  });

  document.querySelectorAll(".card-btn-buy").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.buyid);
      openLotDetails(id);
    });
  });

  document.querySelectorAll(".lot-card").forEach(card => {
    card.addEventListener("click", () => {
      const id = parseInt(card.dataset.id);
      openLotDetails(id);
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
  document.getElementById("lotDetailSeller").innerText = `Продавец: ${currentLot.seller}`;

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
      <div style="font-size: 12px; color: var(--text-secondary);">Сумма в депо: <strong>${d.price} USDT</strong></div>
      <div style="font-size: 12px; color: var(--text-secondary);">Пункт выдачи: ${d.address}</div>
      ${d.status === 'active' ? `<button class="deal-confirm-btn" data-dealid="${d.id}">Подтвердить получение посылки</button>` : ''}
    </div>
  `).join("");

  container.querySelectorAll(".deal-confirm-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const dealId = parseInt(btn.dataset.dealid);
      confirmDealReceived(dealId);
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
}

document.addEventListener("DOMContentLoaded", () => {
  updateBalanceUI();
  updateBadges();
  renderCatalog();
  renderTransactions();
  setupEventListeners();
});
