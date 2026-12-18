const DLP_REGEX = /(?:\+7|8)[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}|@[\w\d_]{4,}|(?:t\.me|telegram|телеграм|телега|тг|whatsapp|ватсап|vk\.com|инста)|https?:\/\/[^\s]+/i;

const DEFAULT_PRODUCTS = [
  {
    id: "lot-101",
    title: "Шёлковые кружевные трусики La Perla (бордо)",
    category: "Трусики",
    wearTime: "6–12 ч",
    scent: "Цветочный",
    price: 85,
    seller: {
      name: "Eva_Dark",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      rating: 4.98,
      dealsCount: 142
    },
    image: "https://images.unsplash.com/photo-1583846783214-7229a91b20ed?auto=format&fit=crop&w=800&q=80",
    description: "Натуральный шёлк, ручное кружево. Носились во время вечернего мероприятия и съёмок. Специфический парфюмерный шлейф с нотами вишни и жасмина.",
    createdAt: Date.now() - 3600000 * 4,
    views: 312
  },
  {
    id: "lot-102",
    title: "Чёрные матовые чулки 20 DEN со стрелкой",
    category: "Чулки и колготки",
    wearTime: "12+ ч",
    scent: "Интенсивный",
    price: 110,
    seller: {
      name: "Alice_V",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
      rating: 5.0,
      dealsCount: 89
    },
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80",
    description: "Итальянские чулки премиум-класса на силиконовой ленте. Носились полный рабочий день под облегающую юбку. Насыщенный мускусный аромат.",
    createdAt: Date.now() - 3600000 * 12,
    views: 540
  },
  {
    id: "lot-103",
    title: "Белые спортивные носочки Nike Dri-FIT",
    category: "Носочки",
    wearTime: "3–6 ч",
    scent: "Мускусный",
    price: 45,
    seller: {
      name: "Mia_Sport",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=150&q=80",
      rating: 4.92,
      dealsCount: 204
    },
    image: "https://images.unsplash.com/photo-1582966772680-860e372bb558?auto=format&fit=crop&w=800&q=80",
    description: "Плотный хлопок. Использовались во время интенсивной кардио-тренировки и пробежки в парке. Сохранены в герметичном вакуумном пакете.",
    createdAt: Date.now() - 3600000 * 20,
    views: 420
  },
  {
    id: "lot-104",
    title: "Атласное боди с глубоким вырезом (чёрное)",
    category: "Боди",
    wearTime: "6–12 ч",
    scent: "Сладкий",
    price: 140,
    seller: {
      name: "Victoria_R",
      avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=150&q=80",
      rating: 4.99,
      dealsCount: 77
    },
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80",
    description: "Сексуальное боди из плотного эластичного атласа. Провело со мной весь вечер на закрытой вечеринке. Сладкий восточный аромат ванили и кожи.",
    createdAt: Date.now() - 3600000 * 30,
    views: 890
  },
  {
    id: "lot-105",
    title: "Кружевной бралетт Agent Provocateur",
    category: "Лифы",
    wearTime: "12+ ч",
    scent: "Натуральный",
    price: 165,
    seller: {
      name: "Eva_Dark",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      rating: 4.98,
      dealsCount: 142
    },
    image: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80",
    description: "Мягкая тонкая сетка с вышивкой. Идеальное прилегание к телу, естественный тёплый аромат кожи без использования агрессивных духов.",
    createdAt: Date.now() - 3600000 * 48,
    views: 630
  },
  {
    id: "lot-106",
    title: "Микро-стринги из прозрачной сетки",
    category: "Трусики",
    wearTime: "1–3 ч",
    scent: "Без запаха",
    price: 60,
    seller: {
      name: "Chloe_Fox",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
      rating: 4.88,
      dealsCount: 53
    },
    image: "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=800&q=80",
    description: "Надевались исключительно для приватной фотосессии в студии. Лёгкий едва уловимый естественный запах чистого женского тела.",
    createdAt: Date.now() - 3600000 * 2,
    views: 280
  }
];

const state = {
  balance: parseFloat(localStorage.getItem("nosheno_balance")) || 320.0,
  products: JSON.parse(localStorage.getItem("nosheno_products")) || DEFAULT_PRODUCTS,
  wishlist: JSON.parse(localStorage.getItem("nosheno_wishlist")) || [],
  deals: JSON.parse(localStorage.getItem("nosheno_deals")) || [],
  filters: {
    wearTime: "Любой",
    categories: [],
    scents: [],
    search: "",
    sort: "all"
  },
  viewMode: "grid",
  currentPage: 1,
  itemsPerPage: 6,
  activeDealId: null,
  uploadedImageBase64: null
};

const dom = {
  headerBalance: document.getElementById("headerBalance"),
  balanceBtn: document.getElementById("balanceBtn"),
  btnDeals: document.getElementById("btnDeals"),
  dealsBadge: document.getElementById("dealsBadge"),
  btnMessages: document.getElementById("btnMessages"),
  messagesBadge: document.getElementById("messagesBadge"),
  btnCreateLotTop: document.getElementById("btnCreateLotTop"),
  searchInput: document.getElementById("searchInput"),
  searchClear: document.getElementById("searchClear"),
  btnResetFilters: document.getElementById("btnResetFilters"),
  wearPillsGroup: document.getElementById("wearPillsGroup"),
  catCheckList: document.getElementById("catCheckList"),
  scentCheckList: document.getElementById("scentCheckList"),
  sortPillsGroup: document.getElementById("sortPillsGroup"),
  viewGridBtn: document.getElementById("viewGridBtn"),
  viewListBtn: document.getElementById("viewListBtn"),
  catalogGrid: document.getElementById("catalogGrid"),
  totalFoundLabel: document.getElementById("totalFoundLabel"),
  paginationGroup: document.getElementById("paginationGroup"),
  toastContainer: document.getElementById("toastContainer"),
  modalWallet: document.getElementById("modalWallet"),
  modalLotDetails: document.getElementById("modalLotDetails"),
  modalCreateLot: document.getElementById("modalCreateLot"),
  modalEscrowDeal: document.getElementById("modalEscrowDeal"),
  modalChat: document.getElementById("modalChat"),
  walletBalanceDisplay: document.getElementById("walletBalanceDisplay"),
  btnDepositTestUsdt: document.getElementById("btnDepositTestUsdt"),
  btnWithdrawSubmit: document.getElementById("btnWithdrawSubmit"),
  lotPhotoInput: document.getElementById("lotPhotoInput"),
  lotPhotoDropzone: document.getElementById("lotPhotoDropzone"),
  lotPhotoPreview: document.getElementById("lotPhotoPreview"),
  createLotForm: document.getElementById("createLotForm"),
  escrowDealContent: document.getElementById("escrowDealContent"),
  chatMessages: document.getElementById("chatMessages"),
  chatInput: document.getElementById("chatInput"),
  btnSendChatMsg: document.getElementById("btnSendChatMsg"),
  dlpWarning: document.getElementById("dlpWarning")
};

function initApp() {
  updateBalanceDisplay();
  updateBadgeStates();
  setupEventListeners();
  renderCatalog();
}

function updateBalanceDisplay() {
  const formatted = `${state.balance.toFixed(2)} USDT`;
  if (dom.headerBalance) dom.headerBalance.textContent = formatted;
  if (dom.walletBalanceDisplay) dom.walletBalanceDisplay.textContent = formatted;
  localStorage.setItem("nosheno_balance", state.balance.toString());
}

function updateBadgeStates() {
  const activeDeals = state.deals.filter(d => d.status !== "Завершена" && d.status !== "Отменена");
  if (dom.dealsBadge) {
    dom.dealsBadge.classList.toggle("visible", activeDeals.length > 0);
  }
}

function showToast(message, type = "info") {
  if (!dom.toastContainer) return;
  const toast = document.createElement("div");
  toast.className = `toast-item ${type}`;

  let iconSvg = `<svg class="toast-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  if (type === "success") {
    iconSvg = `<svg class="toast-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
  } else if (type === "error") {
    iconSvg = `<svg class="toast-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
  }

  toast.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
  dom.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.25s ease-out";
    setTimeout(() => toast.remove(), 250);
  }, 3500);
}

function openModal(modalEl) {
  if (!modalEl) return;
  modalEl.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal(modalEl) {
  if (!modalEl) return;
  modalEl.classList.remove("active");
  if (!document.querySelector(".modal-overlay.active")) {
    document.body.style.overflow = "";
  }
}

function closeAllModals() {
  document.querySelectorAll(".modal-overlay.active").forEach(m => closeModal(m));
}

function setupEventListeners() {
  if (dom.balanceBtn) dom.balanceBtn.addEventListener("click", () => openModal(dom.modalWallet));
  if (dom.btnCreateLotTop) dom.btnCreateLotTop.addEventListener("click", () => openModal(dom.modalCreateLot));
  if (dom.btnDeals) dom.btnDeals.addEventListener("click", () => openDealsListModal());
  if (dom.btnMessages) dom.btnMessages.addEventListener("click", () => openChatModalDefault());

  document.querySelectorAll("[data-modal-close]").forEach(btn => {
    btn.addEventListener("click", e => {
      const modal = e.target.closest(".modal-overlay");
      closeModal(modal);
    });
  });

  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", e => {
      if (e.target === overlay) closeModal(overlay);
    });
  });

  if (dom.searchInput) {
    dom.searchInput.addEventListener("input", e => {
      state.filters.search = e.target.value.trim().toLowerCase();
      dom.searchClear.classList.toggle("visible", state.filters.search.length > 0);
      state.currentPage = 1;
      renderCatalog();
    });
  }

  if (dom.searchClear) {
    dom.searchClear.addEventListener("click", () => {
      dom.searchInput.value = "";
      state.filters.search = "";
      dom.searchClear.classList.remove("visible");
      state.currentPage = 1;
      renderCatalog();
    });
  }

  if (dom.wearPillsGroup) {
    dom.wearPillsGroup.addEventListener("click", e => {
      const pill = e.target.closest(".wear-pill");
      if (!pill) return;
      dom.wearPillsGroup.querySelectorAll(".wear-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      state.filters.wearTime = pill.dataset.wear || "Любой";
      state.currentPage = 1;
      renderCatalog();
    });
  }

  if (dom.catCheckList) {
    dom.catCheckList.addEventListener("change", () => {
      const checked = Array.from(dom.catCheckList.querySelectorAll(".custom-checkbox-input:checked")).map(i => i.value);
      state.filters.categories = checked;
      state.currentPage = 1;
      renderCatalog();
    });
  }

  if (dom.scentCheckList) {
    dom.scentCheckList.addEventListener("change", () => {
      const checked = Array.from(dom.scentCheckList.querySelectorAll(".custom-checkbox-input:checked")).map(i => i.value);
      state.filters.scents = checked;
      state.currentPage = 1;
      renderCatalog();
    });
  }

  if (dom.btnResetFilters) {
    dom.btnResetFilters.addEventListener("click", () => {
      state.filters.wearTime = "Любой";
      state.filters.categories = [];
      state.filters.scents = [];
      state.filters.search = "";
      state.filters.sort = "all";
      state.currentPage = 1;

      if (dom.searchInput) dom.searchInput.value = "";
      if (dom.searchClear) dom.searchClear.classList.remove("visible");

      if (dom.wearPillsGroup) {
        dom.wearPillsGroup.querySelectorAll(".wear-pill").forEach(p => {
          p.classList.toggle("active", p.dataset.wear === "Любой");
        });
      }

      if (dom.catCheckList) {
        dom.catCheckList.querySelectorAll(".custom-checkbox-input").forEach(i => i.checked = false);
      }

      if (dom.scentCheckList) {
        dom.scentCheckList.querySelectorAll(".custom-checkbox-input").forEach(i => i.checked = false);
      }

      if (dom.sortPillsGroup) {
        dom.sortPillsGroup.querySelectorAll(".sort-pill").forEach(p => {
          p.classList.toggle("active", p.dataset.sort === "all");
        });
      }

      renderCatalog();
      showToast("Фильтры сброшены", "info");
    });
  }

  if (dom.sortPillsGroup) {
    dom.sortPillsGroup.addEventListener("click", e => {
      const pill = e.target.closest(".sort-pill");
      if (!pill) return;
      dom.sortPillsGroup.querySelectorAll(".sort-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      state.filters.sort = pill.dataset.sort || "all";
      state.currentPage = 1;
      renderCatalog();
    });
  }

  if (dom.viewGridBtn) {
    dom.viewGridBtn.addEventListener("click", () => {
      state.viewMode = "grid";
      dom.viewGridBtn.classList.add("active");
      dom.viewListBtn.classList.remove("active");
      dom.catalogGrid.classList.remove("list-view");
    });
  }

  if (dom.viewListBtn) {
    dom.viewListBtn.addEventListener("click", () => {
      state.viewMode = "list";
      dom.viewListBtn.classList.add("active");
      dom.viewGridBtn.classList.remove("active");
      dom.catalogGrid.classList.add("list-view");
    });
  }

  if (dom.btnDepositTestUsdt) {
    dom.btnDepositTestUsdt.addEventListener("click", () => {
      state.balance += 100;
      updateBalanceDisplay();
      showToast("Кошелёк пополнен на +100.00 USDT (Testnet Escrow)", "success");
    });
  }

  if (dom.btnWithdrawSubmit) {
    dom.btnWithdrawSubmit.addEventListener("click", () => {
      const amountInput = document.getElementById("withdrawAmountInput");
      const addrInput = document.getElementById("withdrawAddressInput");
      const amount = parseFloat(amountInput ? amountInput.value : 0);
      const addr = addrInput ? addrInput.value.trim() : "";

      if (!addr || addr.length < 16) {
        showToast("Укажите корректный TRC-20 / TON кошелёк", "error");
        return;
      }
      if (isNaN(amount) || amount <= 0 || amount > state.balance) {
        showToast("Недостаточно средств для вывода", "error");
        return;
      }

      state.balance -= amount;
      updateBalanceDisplay();
      if (amountInput) amountInput.value = "";
      if (addrInput) addrInput.value = "";
      closeModal(dom.modalWallet);
      showToast(`Заявка на вывод ${amount.toFixed(2)} USDT отправлена в сеть`, "success");
    });
  }

  setupPhotoUpload();
  setupLotCreation();
  setupChatMessaging();
}

function setupPhotoUpload() {
  if (!dom.lotPhotoDropzone || !dom.lotPhotoInput) return;

  dom.lotPhotoDropzone.addEventListener("click", () => dom.lotPhotoInput.click());

  dom.lotPhotoDropzone.addEventListener("dragover", e => {
    e.preventDefault();
    dom.lotPhotoDropzone.style.borderColor = "var(--accent)";
  });

  dom.lotPhotoDropzone.addEventListener("dragleave", () => {
    dom.lotPhotoDropzone.style.borderColor = "";
  });

  dom.lotPhotoDropzone.addEventListener("drop", e => {
    e.preventDefault();
    dom.lotPhotoDropzone.style.borderColor = "";
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePhotoCompression(e.dataTransfer.files[0]);
    }
  });

  dom.lotPhotoInput.addEventListener("change", e => {
    if (e.target.files && e.target.files[0]) {
      handlePhotoCompression(e.target.files[0]);
    }
  });
}

function handlePhotoCompression(file) {
  if (!file.type.startsWith("image/")) {
    showToast("Поддерживаются только изображения (JPEG, PNG, WEBP)", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = evt => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      const maxDimension = 1200;
      let width = img.width;
      let height = img.height;

      if (width > height && width > maxDimension) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else if (height > maxDimension) {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      state.uploadedImageBase64 = canvas.toDataURL("image/jpeg", 0.82);
      if (dom.lotPhotoPreview) {
        dom.lotPhotoPreview.src = state.uploadedImageBase64;
        dom.lotPhotoPreview.style.display = "block";
      }
      showToast("Фото успешно сжато и подготовлено к публикации", "success");
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
}

function setupLotCreation() {
  if (!dom.createLotForm) return;

  dom.createLotForm.addEventListener("submit", e => {
    e.preventDefault();

    const title = document.getElementById("lotTitleInput").value.trim();
    const category = document.getElementById("lotCategorySelect").value;
    const wearTime = document.getElementById("lotWearSelect").value;
    const scent = document.getElementById("lotScentSelect").value;
    const price = parseFloat(document.getElementById("lotPriceInput").value);
    const description = document.getElementById("lotDescInput").value.trim();

    if (!title || isNaN(price) || price <= 0) {
      showToast("Заполните обязательные поля корректно", "error");
      return;
    }

    const newProduct = {
      id: `lot-${Date.now()}`,
      title,
      category,
      wearTime,
      scent,
      price,
      seller: {
        name: "You_Seller",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
        rating: 5.0,
        dealsCount: 1
      },
      image: state.uploadedImageBase64 || "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80",
      description: description || "Описание отсутствует.",
      createdAt: Date.now(),
      views: 1
    };

    state.products.unshift(newProduct);
    localStorage.setItem("nosheno_products", JSON.stringify(state.products));

    dom.createLotForm.reset();
    state.uploadedImageBase64 = null;
    if (dom.lotPhotoPreview) {
      dom.lotPhotoPreview.src = "";
      dom.lotPhotoPreview.style.display = "none";
    }

    closeModal(dom.modalCreateLot);
    renderCatalog();
    showToast("Лот успешно опубликован в каталоге", "success");
  });
}

function getFilteredAndSortedProducts() {
  return state.products.filter(item => {
    if (state.filters.wearTime !== "Любой" && item.wearTime !== state.filters.wearTime) {
      return false;
    }
    if (state.filters.categories.length > 0 && !state.filters.categories.includes(item.category)) {
      return false;
    }
    if (state.filters.scents.length > 0 && !state.filters.scents.includes(item.scent)) {
      return false;
    }
    if (state.filters.search) {
      const q = state.filters.search;
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchCat = item.category.toLowerCase().includes(q);
      const matchSeller = item.seller.name.toLowerCase().includes(q);
      if (!matchTitle && !matchCat && !matchSeller) return false;
    }
    return true;
  }).sort((a, b) => {
    if (state.filters.sort === "popular") return b.views - a.views;
    if (state.filters.sort === "new") return b.createdAt - a.createdAt;
    if (state.filters.sort === "price_asc") return a.price - b.price;
    if (state.filters.sort === "price_desc") return b.price - a.price;
    return 0;
  });
}

function renderCatalog() {
  if (!dom.catalogGrid) return;

  const filtered = getFilteredAndSortedProducts();
  const total = filtered.length;

  if (dom.totalFoundLabel) {
    dom.totalFoundLabel.textContent = `Найдено: ${total} ${declOfNum(total, ["товар", "товара", "товаров"])}`;
  }

  const totalPages = Math.ceil(total / state.itemsPerPage) || 1;
  if (state.currentPage > totalPages) state.currentPage = totalPages;

  const startIdx = (state.currentPage - 1) * state.itemsPerPage;
  const pageItems = filtered.slice(startIdx, startIdx + state.itemsPerPage);

  if (pageItems.length === 0) {
    dom.catalogGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-muted);">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin: 0 auto 12px; opacity: 0.5;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <p style="font-size: 16px; font-weight: 500; color: var(--text-secondary);">Товары не найдены</p>
        <p style="font-size: 13px; margin-top: 4px;">Попробуйте сбросить фильтры или изменить поисковый запрос</p>
      </div>
    `;
    renderPagination(1, 1);
    return;
  }

  dom.catalogGrid.innerHTML = pageItems.map(item => {
    const isWished = state.wishlist.includes(item.id);
    return `
      <div class="product-card" data-product-id="${item.id}">
        <div class="product-card-media">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="product-card-img" loading="lazy">
          <div class="product-badges-top-left">
            <span class="badge-wear-time">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              ${escapeHtml(item.wearTime)}
            </span>
            <span class="badge-age-limit">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              18+
            </span>
          </div>
          <button class="btn-wishlist ${isWished ? "active" : ""}" data-wishlist-id="${item.id}" title="В избранное">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
        </div>

        <div class="product-card-content">
          <div class="product-card-info">
            <h3 class="product-card-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h3>
            <div class="product-card-seller">
              <img src="${escapeHtml(item.seller.avatar)}" alt="${escapeHtml(item.seller.name)}" class="seller-avatar">
              <span class="seller-name">${escapeHtml(item.seller.name)}</span>
              <svg class="seller-verified-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              <div class="seller-rating">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFB800" stroke="#FFB800" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                <span>${item.seller.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>

          <div class="product-card-footer">
            <span class="product-price">${item.price} USDT</span>
            <button class="btn-add-to-cart" data-buy-id="${item.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
              <span>В корзину</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  attachProductCardEvents();
  renderPagination(state.currentPage, totalPages);
}

function attachProductCardEvents() {
  document.querySelectorAll(".btn-wishlist").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const id = btn.dataset.wishlistId;
      toggleWishlist(id, btn);
    });
  });

  document.querySelectorAll(".btn-add-to-cart").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const id = btn.dataset.buyId;
      initiateEscrowBuy(id);
    });
  });

  document.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", () => {
      const id = card.dataset.productId;
      openLotDetailsModal(id);
    });
  });
}

function toggleWishlist(productId, btnElement) {
  const index = state.wishlist.indexOf(productId);
  if (index >= 0) {
    state.wishlist.splice(index, 1);
    btnElement.classList.remove("active");
    showToast("Удалено из избранного", "info");
  } else {
    state.wishlist.push(productId);
    btnElement.classList.add("active");
    showToast("Добавлено в избранное", "success");
  }
  localStorage.setItem("nosheno_wishlist", JSON.stringify(state.wishlist));
}

function openLotDetailsModal(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product || !dom.modalLotDetails) return;

  product.views += 1;
  const container = document.getElementById("lotDetailsContent");
  if (!container) return;

  container.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
      <div style="border-radius: 12px; overflow: hidden; height: 340px; background: #000;">
        <img src="${escapeHtml(product.image)}" style="width: 100%; height: 100%; object-fit: cover;">
      </div>
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="badge-wear-time">${escapeHtml(product.wearTime)}</span>
          <span class="badge-wear-time" style="color: var(--accent);">${escapeHtml(product.category)}</span>
          <span class="badge-wear-time">Аромат: ${escapeHtml(product.scent)}</span>
        </div>
        <h2 style="font-size: 18px; font-weight: 600; color: #fff; line-height: 1.3;">${escapeHtml(product.title)}</h2>
        <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: var(--bg-card-input); border-radius: 10px; border: 1px solid var(--border-subtle);">
          <img src="${escapeHtml(product.seller.avatar)}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;">
          <div>
            <div style="font-size: 13px; font-weight: 600; color: #fff;">${escapeHtml(product.seller.name)}</div>
            <div style="font-size: 11px; color: var(--text-muted);">Сделок: ${product.seller.dealsCount} • Рейтинг: ${product.seller.rating.toFixed(1)}</div>
          </div>
        </div>
        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; flex: 1;">${escapeHtml(product.description)}</p>
        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid var(--border-subtle);">
          <div style="font-size: 24px; font-weight: 700; color: #fff;">${product.price} USDT</div>
          <button class="btn-primary" id="btnModalBuyNow" style="height: 42px; padding: 0 24px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            Купить через Escrow
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("btnModalBuyNow").addEventListener("click", () => {
    closeModal(dom.modalLotDetails);
    initiateEscrowBuy(product.id);
  });

  openModal(dom.modalLotDetails);
}

function initiateEscrowBuy(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  if (state.balance < product.price) {
    showToast(`Недостаточно средств (${state.balance.toFixed(2)} USDT). Пополните кошелёк.`, "error");
    openModal(dom.modalWallet);
    return;
  }

  const existingDeal = state.deals.find(d => d.productId === productId && d.status === "Оплачено (Escrow)");
  if (existingDeal) {
    showToast("Сделка по этому лоту уже открыта в разделе Escrow", "info");
    openDealEscrowModal(existingDeal.id);
    return;
  }

  state.balance -= product.price;
  updateBalanceDisplay();

  const newDeal = {
    id: `deal-${Date.now()}`,
    productId: product.id,
    productTitle: product.title,
    price: product.price,
    sellerName: product.seller.name,
    sellerAvatar: product.seller.avatar,
    status: "Оплачено (Escrow)",
    createdAt: Date.now(),
    messages: [
      {
        sender: "system",
        text: `Escrow-смарт-контракт активирован. Сумма ${product.price} USDT заморожена до подтверждения получения покупателем.`,
        time: formatTime(Date.now())
      }
    ]
  };

  state.deals.unshift(newDeal);
  localStorage.setItem("nosheno_deals", JSON.stringify(state.deals));
  updateBadgeStates();

  showToast(`Оплачено ${product.price} USDT. Средства заморожены в Escrow`, "success");
  openDealEscrowModal(newDeal.id);
}

function openDealEscrowModal(dealId) {
  const deal = state.deals.find(d => d.id === dealId);
  if (!deal || !dom.modalEscrowDeal) return;

  state.activeDealId = deal.id;
  const container = dom.escrowDealContent;
  if (!container) return;

  const isCompleted = deal.status === "Завершена";

  container.innerHTML = `
    <div class="deal-steps">
      <div class="deal-step completed">
        <div class="deal-step-circle">✓</div>
        <span class="deal-step-label">Оплата</span>
      </div>
      <div class="deal-step ${isCompleted ? "completed" : "active"}">
        <div class="deal-step-circle">${isCompleted ? "✓" : "2"}</div>
        <span class="deal-step-label">Escrow</span>
      </div>
      <div class="deal-step ${isCompleted ? "completed" : ""}">
        <div class="deal-step-circle">${isCompleted ? "✓" : "3"}</div>
        <span class="deal-step-label">Получение</span>
      </div>
    </div>

    <div style="background: var(--bg-card-input); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; color: var(--text-muted);">Номер сделки:</span>
        <span style="font-family: monospace; font-size: 12px; color: var(--text-primary);">${deal.id}</span>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; color: var(--text-muted);">Товар:</span>
        <span style="font-size: 13px; font-weight: 600; color: #fff;">${escapeHtml(deal.productTitle)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; color: var(--text-muted);">Продавец:</span>
        <span style="font-size: 13px; color: var(--accent); font-weight: 500;">${escapeHtml(deal.sellerName)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; color: var(--text-muted);">Депонировано:</span>
        <span style="font-size: 16px; font-weight: 700; color: var(--status-green);">${deal.price} USDT</span>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; color: var(--text-muted);">Статус:</span>
        <span style="font-size: 12px; font-weight: 600; color: ${isCompleted ? "var(--status-green)" : "var(--status-gold)"};">${deal.status}</span>
      </div>
    </div>

    <div style="display: flex; gap: 12px;">
      <button class="btn-secondary" id="btnOpenDealChat" style="flex: 1;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        Чат по сделке
      </button>
      ${!isCompleted ? `
        <button class="btn-primary" id="btnConfirmReleaseEscrow" style="flex: 1.2;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="20 6 9 17 4 12"/></svg>
          Подтвердить получение
        </button>
      ` : ""}
    </div>
  `;

  document.getElementById("btnOpenDealChat").addEventListener("click", () => {
    closeModal(dom.modalEscrowDeal);
    openChatModalForDeal(deal.id);
  });

  const confirmBtn = document.getElementById("btnConfirmReleaseEscrow");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      deal.status = "Завершена";
      deal.messages.push({
        sender: "system",
        text: `Покупатель подтвердил получение заказа. Замороженные средства (${deal.price} USDT) переведены на баланс продавца.`,
        time: formatTime(Date.now())
      });
      localStorage.setItem("nosheno_deals", JSON.stringify(state.deals));
      updateBadgeStates();
      showToast("Сделка успешно закрыта. Средства переведены продавцу!", "success");
      openDealEscrowModal(deal.id);
    });
  }

  openModal(dom.modalEscrowDeal);
}

function openDealsListModal() {
  if (state.deals.length === 0) {
    showToast("У вас пока нет активных или завершённых сделок", "info");
    return;
  }
  openDealEscrowModal(state.deals[0].id);
}

function setupChatMessaging() {
  if (!dom.btnSendChatMsg || !dom.chatInput) return;

  dom.btnSendChatMsg.addEventListener("click", () => handleSendMessage());
  dom.chatInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  });

  dom.chatInput.addEventListener("input", () => {
    if (dom.dlpWarning) dom.dlpWarning.classList.remove("visible");
  });
}

function handleSendMessage() {
  const text = dom.chatInput.value.trim();
  if (!text) return;

  if (DLP_REGEX.test(text)) {
    if (dom.dlpWarning) dom.dlpWarning.classList.add("visible");
    showToast("Передача прямых контактов запрещена правилами Escrow", "error");
    return;
  }

  const deal = state.deals.find(d => d.id === state.activeDealId) || state.deals[0];
  if (!deal) {
    showToast("Нет активной сделки для отправки сообщений", "error");
    return;
  }

  deal.messages.push({
    sender: "buyer",
    text,
    time: formatTime(Date.now())
  });

  localStorage.setItem("nosheno_deals", JSON.stringify(state.deals));
  dom.chatInput.value = "";
  if (dom.dlpWarning) dom.dlpWarning.classList.remove("visible");

  renderChatMessages(deal);

  setTimeout(() => {
    if (deal.status !== "Завершена") {
      deal.messages.push({
        sender: "seller",
        text: "Спасибо за заказ! Посылка собрана в вакуумную упаковку и передана курьеру. Трек-номер скоро появится.",
        time: formatTime(Date.now())
      });
      localStorage.setItem("nosheno_deals", JSON.stringify(state.deals));
      renderChatMessages(deal);
    }
  }, 1200);
}

function openChatModalDefault() {
  if (state.deals.length === 0) {
    showToast("Чат доступен только по активным сделкам", "info");
    return;
  }
  openChatModalForDeal(state.deals[0].id);
}

function openChatModalForDeal(dealId) {
  const deal = state.deals.find(d => d.id === dealId);
  if (!deal || !dom.modalChat) return;

  state.activeDealId = deal.id;
  renderChatMessages(deal);
  openModal(dom.modalChat);
}

function renderChatMessages(deal) {
  if (!dom.chatMessages) return;

  dom.chatMessages.innerHTML = deal.messages.map(msg => {
    if (msg.sender === "system") {
      return `
        <div class="chat-message system">
          <span>${escapeHtml(msg.text)}</span>
        </div>
      `;
    }
    const isOwn = msg.sender === "buyer";
    return `
      <div class="chat-message ${isOwn ? "own" : ""}">
        <div>${escapeHtml(msg.text)}</div>
        <span class="chat-time">${msg.time}</span>
      </div>
    `;
  }).join("");

  dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
}

function renderPagination(currentPage, totalPages) {
  if (!dom.paginationGroup) return;

  if (totalPages <= 1) {
    dom.paginationGroup.innerHTML = `
      <button class="pagination-btn active">1</button>
    `;
    return;
  }

  let html = "";
  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button class="pagination-btn ${i === currentPage ? "active" : ""}" data-page="${i}">
        ${i}
      </button>
    `;
  }

  dom.paginationGroup.innerHTML = html;

  dom.paginationGroup.querySelectorAll(".pagination-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.currentPage = parseInt(btn.dataset.page, 10);
      renderCatalog();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function declOfNum(number, titles) {
  const cases = [2, 0, 1, 1, 1, 2];
  return titles[
    number % 100 > 4 && number % 100 < 20
      ? 2
      : cases[number % 10 < 5 ? number % 10 : 5]
  ];
}

function formatTime(timestamp) {
  const d = new Date(timestamp);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

document.addEventListener("DOMContentLoaded", initApp);
