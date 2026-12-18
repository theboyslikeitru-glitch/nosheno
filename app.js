Вот оба файла — **`styles.css`** и **`app.js`**, полностью переработанные под приложенный макет:
* Системный шрифт iOS (`SF Pro Display / Text`).
* Кнопка **«В корзину»** цвета `#f9327b` с белой SVG-иконкой тележки.
* Круглый аватар профиля в правом углу шапки.
* Навигация с интерактивной светящейся точкой уведомлений на иконке «Сообщения».
* Фильтры единым блоком (плашки срока носки, категории, ароматы, особенности).
* Плавное переключение режимов **Сетка / Список**.
* Верхняя панель сортировки («Все товары», «Популярные», «Новые», «Сначала дешёвые», «Сначала дорогие») с векторными SVG.
* Полный отказ от эмодзи в пользу чистых SVG-иконок.

---

### Файл `styles.css`:

```css
:root {
  --bg-base: #0e0f14;
  --bg-surface: #13141b;
  --bg-card: #181922;
  --bg-card-hover: #1f202c;
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-hover: rgba(249, 50, 123, 0.4);
  --accent: #f9327b;
  --accent-hover: #ff4b8d;
  --accent-gradient: linear-gradient(135deg, #f9327b, #c1125f);
  --status-success: #00E676;
  --status-warning: #FFB300;
  --status-danger: #FF3D71;
  --text-primary: #FFFFFF;
  --text-secondary: #9E9EA8;
  --text-muted: #5C5D69;
  --font-ios: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg-base);
  color: var(--text-primary);
  font-family: var(--font-ios);
  min-height: 100vh;
  line-height: 1.45;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

.header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 28px;
  background: rgba(19, 20, 27, 0.92);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-subtle);
  gap: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.logo-group {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.logo-star {
  filter: drop-shadow(0 0 8px rgba(249, 50, 123, 0.6));
}

.logo {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #FFF;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.nav-item:hover,
.nav-item.active {
  color: #FFF;
}

.nav-item.active {
  background: rgba(255, 255, 255, 0.05);
}

.nav-icon-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.nav-dot {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 8px var(--accent);
  display: block;
}

.nav-dot.hidden {
  display: none !important;
}

.nav-badge {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 10px;
  background: var(--accent);
  color: #FFF;
  font-weight: 700;
}

.header-search {
  flex: 1;
  max-width: 440px;
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 14px;
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 9px 16px 9px 38px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 13.5px;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  border-color: var(--accent);
  background: rgba(255, 255, 255, 0.08);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.balance-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.balance-pill:hover {
  border-color: var(--accent);
}

.action-btn {
  position: relative;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  padding: 8px 12px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.08);
}

.btn-create-lot {
  background: rgba(249, 50, 123, 0.12);
  border: 1px solid rgba(249, 50, 123, 0.35);
  color: #FFF;
  font-weight: 700;
}

.btn-create-lot:hover {
  background: var(--accent);
}

.user-avatar-wrap {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  border: 1.5px solid var(--border-subtle);
  transition: border-color 0.2s ease;
}

.user-avatar-wrap:hover {
  border-color: var(--accent);
}

.user-avatar-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.badge-count {
  background: var(--accent);
  color: #FFF;
  font-size: 10px;
  font-weight: bold;
  padding: 2px 5px;
  border-radius: 10px;
}

.app-layout {
  display: flex;
  min-height: calc(100vh - 66px);
  width: 100%;
}

.sidebar {
  width: 290px;
  padding: 24px;
  background: var(--bg-surface);
  border-right: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sidebar-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 800;
}

.sidebar-reset-link {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s ease;
}

.sidebar-reset-link:hover {
  color: var(--accent);
}

.filter-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-block-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 700;
  color: #FFF;
}

.wear-pills-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.wear-pill {
  padding: 8px 4px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
  transition: all 0.2s ease;
}

.wear-pill.active,
.wear-pill:hover {
  background: var(--accent);
  border-color: var(--accent);
  color: #FFF;
}

.custom-check-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.custom-check-row {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 13.5px;
  user-select: none;
}

.custom-check-row input {
  display: none;
}

.custom-box {
  width: 17px;
  height: 17px;
  border: 1px solid var(--border-subtle);
  border-radius: 5px;
  margin-right: 10px;
  background: rgba(255, 255, 255, 0.04);
  position: relative;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.custom-check-row input:checked + .custom-box {
  background: var(--accent);
  border-color: var(--accent);
}

.custom-check-row input:checked + .custom-box::after {
  content: "";
  position: absolute;
  left: 5px;
  top: 2px;
  width: 4px;
  height: 8px;
  border: solid #FFF;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.check-label-text {
  color: var(--text-secondary);
  flex: 1;
}

.custom-check-row input:checked ~ .check-label-text {
  color: #FFF;
}

.check-count {
  font-size: 12px;
  color: var(--text-muted);
}

.premium-promo-card {
  margin-top: auto;
  background: linear-gradient(135deg, rgba(249, 50, 123, 0.12), rgba(20, 14, 28, 0.9));
  border: 1px solid rgba(249, 50, 123, 0.25);
  border-radius: 16px;
  padding: 16px;
}

.promo-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.promo-title {
  font-size: 14px;
  font-weight: 800;
  color: #FFF;
}

.promo-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.4;
  margin-bottom: 12px;
}

.promo-btn {
  width: 100%;
  padding: 8px 12px;
  background: var(--accent);
  border: none;
  border-radius: 10px;
  color: #FFF;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.promo-btn:hover {
  opacity: 0.9;
}

.main-content {
  flex: 1;
  padding: 24px 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.catalog-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.sort-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sort-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sort-tab.active,
.sort-tab:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #FFF;
}

.sort-tab.active {
  background: var(--accent);
  border-color: var(--accent);
}

.view-switchers {
  display: flex;
  align-items: center;
  gap: 6px;
}

.view-btn {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-btn.active,
.view-btn:hover {
  color: #FFF;
  border-color: var(--border-hover);
}

.catalog-grid {
  display: grid;
  transition: all 0.3s ease;
}

.catalog-grid.view-grid {
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 22px;
}

.catalog-grid.view-list {
  grid-template-columns: 1fr;
  gap: 14px;
}

.lot-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: all 0.3s ease;
}

.lot-card:hover {
  border-color: var(--border-hover);
  transform: translateY(-3px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4);
}

.catalog-grid.view-list .lot-card {
  flex-direction: row;
  height: 180px;
}

.card-img-wrapper {
  position: relative;
  width: 100%;
  height: 240px;
  background: #111118;
}

.catalog-grid.view-list .card-img-wrapper {
  width: 240px;
  height: 100%;
  flex-shrink: 0;
}

.card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-badges-row {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 6px;
}

.card-top-badge {
  background: rgba(14, 15, 20, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 11.5px;
  font-weight: 600;
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  gap: 5px;
}

.card-wish-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(14, 15, 20, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #FFF;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: all 0.2s ease;
}

.card-wish-btn.active {
  color: var(--accent);
  border-color: var(--accent);
}

.card-body {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.card-title {
  font-size: 14.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-seller-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary);
}

.card-seller-left {
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}

.card-rating-right {
  display: flex;
  align-items: center;
  gap: 3px;
  color: var(--text-muted);
}

.card-footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
}

.card-price {
  font-size: 17px;
  font-weight: 800;
  color: #FFF;
}

.btn-add-cart {
  padding: 8px 14px;
  background: var(--accent);
  border: none;
  border-radius: 10px;
  color: #FFF;
  font-size: 12.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.btn-add-cart:hover {
  background: var(--accent-hover);
}

.catalog-bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid var(--border-subtle);
  flex-wrap: wrap;
  gap: 16px;
}

.total-found-text {
  font-size: 13px;
  color: var(--text-muted);
}

.pagination-list {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-pill {
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.page-pill:hover {
  border-color: var(--border-subtle);
  color: #FFF;
}

.page-pill.active {
  background: var(--accent);
  color: #FFF;
}

.page-dots {
  color: var(--text-muted);
  font-size: 12px;
  padding: 0 4px;
}

.modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
  align-items: center;
  justify-content: center;
}

.modal.active {
  display: flex;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
}

.modal-window {
  position: relative;
  z-index: 2;
  background: #14151D;
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  width: 90%;
  max-width: 580px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
}

.modal-window-lg {
  max-width: 880px;
}

.modal-close {
  position: absolute;
  top: 20px;
  right: 20px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 20px;
  cursor: pointer;
}

.modal-title {
  font-size: 19px;
  font-weight: 800;
  margin-bottom: 20px;
}

.wallet-balance-card {
  background: rgba(249, 50, 123, 0.1);
  border: 1px solid rgba(249, 50, 123, 0.25);
  border-radius: 14px;
  padding: 18px;
  text-align: center;
  margin-bottom: 18px;
}

.wallet-balance-label {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.wallet-balance-val {
  font-size: 30px;
  font-weight: 800;
  color: #FFF;
}

.wallet-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 12px;
}

.wallet-tab {
  flex: 1;
  padding: 8px 12px;
  background: transparent;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.wallet-tab.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #FFF;
}

.wallet-tab-content {
  display: none;
  flex-direction: column;
  gap: 14px;
}

.wallet-tab-content.active {
  display: flex;
}

.wallet-network-selector {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.network-buttons {
  display: flex;
  gap: 8px;
}

.network-btn {
  flex: 1;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.network-btn.active {
  border-color: var(--accent);
  color: #FFF;
  background: rgba(249, 50, 123, 0.12);
}

.qr-preview-box {
  display: flex;
  justify-content: center;
  margin: 4px 0;
}

.qr-mock-frame {
  width: 130px;
  height: 130px;
  background: #FFF;
  border-radius: 12px;
  padding: 8px;
}

.qr-matrix-sim {
  width: 100%;
  height: 100%;
  background: repeating-conic-gradient(#000 0% 25%, #FFF 0% 50%) 50% / 12px 12px;
  border-radius: 4px;
}

.address-copy-row {
  display: flex;
  gap: 8px;
}

.address-copy-row .form-input {
  flex: 1;
  font-family: monospace;
  font-size: 12px;
}

.deposit-memo-box {
  background: rgba(255, 179, 0, 0.1);
  border: 1px solid var(--status-warning);
  border-radius: 8px;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.memo-title {
  font-size: 11px;
  color: var(--status-warning);
  font-weight: 700;
}

.memo-value {
  font-family: monospace;
  font-size: 15px;
  font-weight: 800;
  color: #FFF;
}

.payout-calc-box {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.calc-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--text-secondary);
}

.calc-row.total {
  border-top: 1px solid var(--border-subtle);
  padding-top: 6px;
  font-weight: 700;
  color: #FFF;
}

.tx-history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
}

.tx-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 10px 14px;
}

.tx-type {
  font-size: 13px;
  font-weight: 600;
}

.tx-date {
  font-size: 11px;
  color: var(--text-muted);
}

.tx-amount {
  font-size: 13.5px;
  font-weight: 800;
}

.tx-amount.positive {
  color: var(--status-success);
}

.tx-amount.negative {
  color: var(--status-danger);
}

.lot-details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
}

.lot-gallery img {
  width: 100%;
  height: 280px;
  object-fit: cover;
  border-radius: 14px;
  border: 1px solid var(--border-subtle);
}

.lot-specs-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.spec-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  padding-bottom: 6px;
}

.spec-label {
  color: var(--text-secondary);
}

.spec-value {
  font-weight: 600;
}

.seller-rating-box {
  margin-top: 14px;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.seller-rating-box:hover {
  border-color: var(--accent);
}

.ppv-box {
  margin: 14px 0;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  overflow: hidden;
  background: #181824;
}

.ppv-header {
  padding: 8px 12px;
  font-size: 12.5px;
  font-weight: 700;
  display: flex;
  justify-content: space-between;
}

.ppv-price {
  color: var(--accent);
}

.ppv-media-container {
  position: relative;
  width: 100%;
  height: 180px;
}

.ppv-blurred-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(22px);
  transform: scale(1.1);
  transition: filter 0.5s ease;
}

.ppv-blurred-img.unlocked {
  filter: blur(0);
  transform: scale(1);
}

.ppv-lock-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.55);
  gap: 8px;
  font-size: 13px;
}

.btn-unlock-ppv {
  padding: 7px 14px;
  background: var(--accent);
  border: none;
  border-radius: 8px;
  color: #FFF;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.form-label {
  font-size: 12.5px;
  color: var(--text-secondary);
  font-weight: 600;
}

.form-input {
  width: 100%;
  padding: 9px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  color: #FFF;
  font-size: 13.5px;
  outline: none;
}

.form-input:focus {
  border-color: var(--accent);
}

.upload-dropzone {
  border: 2px dashed var(--border-subtle);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 13px;
}

.upload-dropzone:hover {
  border-color: var(--accent);
}

.form-submit-btn {
  width: 100%;
  padding: 11px;
  background: var(--accent);
  border: none;
  border-radius: 10px;
  color: #FFF;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  margin-top: 10px;
}

.form-submit-btn:hover {
  background: var(--accent-hover);
}

.btn-cart-theme {
  background: var(--accent) !important;
}

.btn-cart-theme:hover {
  background: var(--accent-hover) !important;
}

.escrow-deal-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.deal-header {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.deal-status {
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
}

.deal-status.active {
  background: rgba(255, 179, 0, 0.15);
  color: var(--status-warning);
}

.deal-status.completed {
  background: rgba(0, 230, 118, 0.15);
  color: var(--status-success);
}

.chat-box {
  display: flex;
  flex-direction: column;
  height: 360px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chat-bubble {
  max-width: 80%;
  padding: 9px 13px;
  border-radius: 12px;
  font-size: 13px;
}

.chat-bubble.seller {
  background: rgba(255, 255, 255, 0.08);
  align-self: flex-start;
}

.chat-bubble.buyer {
  background: var(--accent);
  align-self: flex-end;
}

.chat-input-row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

#toastContainer {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.toast {
  background: #181922;
  border: 1px solid var(--accent);
  color: #FFF;
  padding: 11px 18px;
  border-radius: 10px;
  font-size: 13.5px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  transform: translateY(20px);
  opacity: 0;
  transition: all 0.3s ease;
}

.toast.show {
  transform: translateY(0);
  opacity: 1;
}

.hidden {
  display: none !important;
}

@media (max-width: 1024px) {
  .app-layout {
    flex-direction: column;
  }
  .sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid var(--border-subtle);
  }
  .lot-details-grid {
    grid-template-columns: 1fr;
  }
  .catalog-grid.view-list .lot-card {
    flex-direction: column;
    height: auto;
  }
  .catalog-grid.view-list .card-img-wrapper {
    width: 100%;
    height: 220px;
  }
}
```

---

### Файл `app.js`:

```javascript
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    title: "Нежный комплект с бантиками ♡",
    category: "lingerie",
    wearHours: "1-3",
    fabric: "Шелк и тюль",
    scent: "Цветочный",
    scentKey: "floral",
    price: 62.00,
    seller: "LunaShop",
    rating: "4.9 (342)",
    features: ["masturbation"],
    popularScore: 342,
    dateAdded: 5,
    img: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=700&q=80",
    ppvImg: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 2,
    title: "Чёрный кружевной комплект",
    category: "lingerie",
    wearHours: "3-6",
    fabric: "Французское кружево",
    scent: "Ванильный",
    scentKey: "vanilla",
    price: 59.00,
    seller: "DarkLace",
    rating: "4.8 (127)",
    features: ["discharge"],
    popularScore: 127,
    dateAdded: 4,
    img: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&q=80",
    ppvImg: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 3,
    title: "Милый комплект с розовыми бантиками",
    category: "lingerie",
    wearHours: "6-12",
    fabric: "Атлас и кружево",
    scent: "Фруктовый",
    scentKey: "fruity",
    price: 54.00,
    seller: "KittyDream",
    rating: "4.9 (201)",
    features: [],
    popularScore: 201,
    dateAdded: 6,
    img: "https://images.unsplash.com/photo-1582966772680-860e372bb558?auto=format&fit=crop&w=700&q=80",
    ppvImg: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 4,
    title: "Сексуальный комплект «Heart»",
    category: "erotic",
    wearHours: "12+",
    fabric: "Красный бархат и гипюр",
    scent: "Цветочный",
    scentKey: "floral",
    price: 69.00,
    seller: "RosesShop",
    rating: "4.9 (176)",
    features: ["periods"],
    popularScore: 176,
    dateAdded: 3,
    img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=700&q=80",
    ppvImg: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 5,
    title: "Боди с подвязками",
    category: "erotic",
    wearHours: "1-3",
    fabric: "Нейлон и корсетная сетка",
    scent: "Без запаха",
    scentKey: "none",
    price: 74.00,
    seller: "ArdorStore",
    rating: "4.8 (93)",
    features: ["masturbation"],
    popularScore: 93,
    dateAdded: 2,
    img: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80",
    ppvImg: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 6,
    title: "Нежный лавандовый комплект",
    category: "lingerie",
    wearHours: "3-6",
    fabric: "Шелк и шифон",
    scent: "Цветочный",
    scentKey: "floral",
    price: 57.00,
    seller: "SweetLace",
    rating: "4.9 (119)",
    features: [],
    popularScore: 119,
    dateAdded: 1,
    img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80",
    ppvImg: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&q=80"
  }
];

let balance = parseFloat(localStorage.getItem("nosheno_balance")) || 45.00;
let products = JSON.parse(localStorage.getItem("nosheno_products")) || DEFAULT_PRODUCTS;
let wishlist = JSON.parse(localStorage.getItem("nosheno_wishlist")) || [];
let deals = JSON.parse(localStorage.getItem("nosheno_deals")) || [];
let transactions = JSON.parse(localStorage.getItem("nosheno_txs")) || [
  { id: 1, type: "Стартовый баланс", amount: "+45.00 USDT", date: "Декабрь 2026", isPositive: true }
];

let currentLot = null;
let currentSort = "all";
let currentView = "grid";
let selectedWearHour = "1-3";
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
      <div>
        <div class="tx-type">${tx.type}</div>
        <div class="tx-date">${tx.date}</div>
      </div>
      <div class="tx-amount ${tx.isPositive ? 'positive' : 'negative'}">${tx.amount}</div>
    </div>
  `).join("");
}

function updateBadges() {
  const wishBadge = document.getElementById("wishlistBadge");
  const dealsCount = document.getElementById("dealsCount");

  if (wishlist.length > 0) {
    wishBadge.innerText = wishlist.length;
    wishBadge.classList.remove("hidden");
  } else {
    wishBadge.classList.add("hidden");
  }

  const activeDeals = deals.filter(d => d.status === "active").length;
  if (activeDeals > 0) {
    dealsCount.innerText = activeDeals;
    dealsCount.classList.remove("hidden");
  } else {
    dealsCount.classList.add("hidden");
  }
}

function getSelectedCheckboxes(containerId) {
  const checked = document.querySelectorAll(`#${containerId} input[type="checkbox"]:checked`);
  return Array.from(checked).map(cb => cb.value);
}

function renderCatalog() {
  const grid = document.getElementById("catalogGrid");
  const selectedCats = getSelectedCheckboxes("catCheckList");
  const selectedScents = getSelectedCheckboxes("scentCheckList");
  const selectedFeatures = getSelectedCheckboxes("featuresCheckList");
  const searchQuery = document.getElementById("searchInput").value.toLowerCase().trim();

  let filtered = products.filter(p => {
    if (selectedWearHour !== "any" && p.wearHours !== selectedWearHour) return false;
    if (selectedCats.length > 0 && !selectedCats.includes(p.category)) return false;
    if (selectedScents.length > 0 && !selectedScents.includes("any") && !selectedScents.includes(p.scentKey)) return false;
    if (selectedFeatures.length > 0) {
      const hasAnyFeature = selectedFeatures.some(f => p.features && p.features.includes(f));
      if (!hasAnyFeature) return false;
    }
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery)) return false;
    return true;
  });

  if (currentSort === "popular") {
    filtered.sort((a, b) => (b.popularScore || 0) - (a.popularScore || 0));
  } else if (currentSort === "new") {
    filtered.sort((a, b) => (b.dateAdded || 0) - (a.dateAdded || 0));
  } else if (currentSort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  document.getElementById("totalFoundLabel").innerText = `Найдено: ${filtered.length} товаров`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding: 48px; color: var(--text-secondary);">По выбранным параметрам ничего не найдено</div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const isWished = wishlist.includes(p.id);
    return `
      <div class="lot-card" data-id="${p.id}">
        <div class="card-img-wrapper">
          <img class="card-img" src="${p.img}" alt="${p.title}">
          <div class="card-badges-row">
            <span class="card-top-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              ${p.wearHours} ч
            </span>
            <span class="card-top-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f9327b" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              18+
            </span>
          </div>
          <button class="card-wish-btn ${isWished ? 'active' : ''}" data-wishid="${p.id}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWished ? '#f9327b' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>
        <div class="card-body">
          <div class="card-title">${p.title}</div>
          <div class="card-seller-row">
            <div class="card-seller-left">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              <span>${p.seller}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#f9327b">
                <path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z"/>
              </svg>
            </div>
            <div class="card-rating-right">
              <span>☆</span>
              <span>${p.rating}</span>
            </div>
          </div>
          <div class="card-footer">
            <div class="card-price">${p.price.toFixed(2)} USDT</div>
            <button class="btn-add-cart" data-cartid="${p.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              В корзину
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  document.querySelectorAll(".card-wish-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWishlist(parseInt(btn.dataset.wishid));
    });
  });

  document.querySelectorAll(".btn-add-cart").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openLotDetails(parseInt(btn.dataset.cartid));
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
  document.getElementById("lotDetailWear").innerText = `${currentLot.wearHours} ч`;
  document.getElementById("lotDetailFabric").innerText = currentLot.fabric;
  document.getElementById("lotDetailScent").innerText = currentLot.scent;

  const sellerBox = document.querySelector(".seller-rating-box");
  if (sellerBox) {
    sellerBox.innerHTML = `
      <span>Продавец: <strong>${currentLot.seller}</strong> (${currentLot.rating})</span>
      <span style="color:var(--accent); font-size:12px; font-weight:700;">Профиль ▶</span>
    `;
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
    showToast("Недостаточно средств (требуется 5.00 USDT)");
    return;
  }
  balance -= 5.0;
  updateBalanceUI();
  addTransaction("PPV Разблокировка", 5.0, false);

  const ppvImg = document.getElementById("ppvBlurredImg");
  const ppvLock = document.getElementById("ppvLockOverlay");
  ppvImg.classList.add("unlocked");
  ppvLock.classList.add("hidden");
  showToast("PPV медиа разблокировано (-5.00 USDT)");
}

function handleEscrowBuy() {
  if (!currentLot) return;
  const address = document.getElementById("shippingAddressInput").value.trim();
  if (!address) {
    showToast("Укажите постамат или адрес СДЭК!");
    return;
  }
  if (balance < currentLot.price) {
    showToast(`Недостаточно средств. Цена: ${currentLot.price.toFixed(2)} USDT.`);
    return;
  }

  balance -= currentLot.price;
  updateBalanceUI();
  addTransaction(`Escrow покупка: ${currentLot.title.slice(0, 16)}...`, currentLot.price, false);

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
  showToast("Заказ оформлен! Средства депонированы в Escrow.");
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
        <span class="deal-status ${d.status}">${d.status === 'active' ? 'В пути' : 'Завершена'}</span>
      </div>
      <div style="font-size: 13px;">${d.lotTitle} (${d.price.toFixed(2)} USDT)</div>
      <div style="font-size: 12px; color: var(--text-secondary);">Пункт выдачи: ${d.address}</div>
      ${d.status === 'active' ? `<button class="form-submit-btn" style="margin-top:6px;" onclick="confirmDealReceived(${d.id})">Подтвердить получение</button>` : ''}
    </div>
  `).join("");
}

window.confirmDealReceived = function(id) {
  const deal = deals.find(d => d.id === id);
  if (!deal) return;
  deal.status = "completed";
  localStorage.setItem("nosheno_deals", JSON.stringify(deals));
  updateBadges();
  renderEscrowDeals();
  showToast("Сделка закрыта. 15% комиссия удержана, средства переведены продавцу.");
};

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
      callback(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function handleCreateLot() {
  const title = document.getElementById("newLotTitle").value.trim();
  const category = document.getElementById("newLotCategory").value;
  const wearHours = document.getElementById("newLotWearDays").value;
  const fabric = document.getElementById("newLotFabric").value.trim() || "Шелк";
  const scent = document.getElementById("newLotScent").value;
  const price = parseFloat(document.getElementById("newLotPrice").value) || 35.0;

  if (!title) {
    showToast("Введите название объявления");
    return;
  }

  const newLot = {
    id: Date.now(),
    title: title,
    category: category,
    wearHours: wearHours,
    fabric: fabric,
    scent: scent,
    scentKey: "floral",
    price: price,
    seller: "Вы (Продавец)",
    rating: "5.0 (Новый)",
    features: [],
    popularScore: 1,
    dateAdded: Date.now(),
    img: uploadedCompressedPhoto || "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=700&q=80",
    ppvImg: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80"
  };

  products.unshift(newLot);
  localStorage.setItem("nosheno_products", JSON.stringify(products));
  renderCatalog();
  document.getElementById("modalCreateLot").classList.remove("active");
  showToast("Товар успешно добавлен в каталог!");
}

function setupWalletModal() {
  const modal = document.getElementById("modalWallet");
  const openWallet = () => {
    modal.classList.add("active");
    renderTransactions();
  };

  document.getElementById("balanceBtn").addEventListener("click", openWallet);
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
    showToast("Адрес кошелька скопирован!");
  });

  document.getElementById("btnSimulateDeposit").addEventListener("click", () => {
    balance += 50.0;
    updateBalanceUI();
    addTransaction(`Депозит USDT (${activeDepositNetwork})`, 50.0, true);
    showToast("Блокчейн депозит подтвержден: +50.00 USDT!");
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
      showToast("Введите адрес получателя!");
      return;
    }
    if (amount < 10) {
      showToast("Минимальный вывод — 10 USDT");
      return;
    }
    if (amount > balance) {
      showToast("Недостаточно средств на балансе!");
      return;
    }

    balance -= amount;
    updateBalanceUI();
    addTransaction(`Вывод USDT (${activeWithdrawNetwork})`, amount, false);
    amountInput.value = "";
    document.getElementById("withdrawAddressInput").value = "";
    document.getElementById("withdrawFeeVal").innerText = "0.00 USDT";
    document.getElementById("withdrawTotalVal").innerText = "0.00 USDT";
    showToast(`Заявка на вывод ${amount.toFixed(2)} USDT создана`);
  });
}

function setupChatModal() {
  const chatModal = document.getElementById("modalChat");
  const msgDot = document.getElementById("msgNotificationDot");

  document.getElementById("navMessages").addEventListener("click", () => {
    chatModal.classList.add("active");
    msgDot.classList.add("hidden");
  });

  document.getElementById("btnCloseChat").addEventListener("click", () => chatModal.classList.remove("active"));

  const chatInput = document.getElementById("chatInput");
  const sendBtn = document.getElementById("btnSendChat");
  const messagesBox = document.getElementById("chatMessages");

  const sendMessage = () => {
    const text = chatInput.value.trim();
    if (!text) return;

    if (DLP_REGEX.test(text)) {
      showToast("Безопасность: Передача контактов строго запрещена!");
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
      sellerMsg.innerText = "Здравствуйте! Заказ упакован в стерильный вакуум и готов к отправке.";
      messagesBox.appendChild(sellerMsg);
      messagesBox.scrollTop = messagesBox.scrollHeight;
      msgDot.classList.remove("hidden");
    }, 1200);
  };

  sendBtn.addEventListener("click", sendMessage);
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

function setupEventListeners() {
  document.querySelectorAll(".wear-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".wear-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      selectedWearHour = pill.dataset.wear;
      renderCatalog();
    });
  });

  document.querySelectorAll("#catCheckList input, #scentCheckList input, #featuresCheckList input").forEach(input => {
    input.addEventListener("change", renderCatalog);
  });

  document.querySelectorAll(".sort-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".sort-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      currentSort = tab.dataset.sort;
      renderCatalog();
    });
  });

  const gridBtn = document.getElementById("btnViewGrid");
  const listBtn = document.getElementById("btnViewList");
  const catalogGrid = document.getElementById("catalogGrid");

  gridBtn.addEventListener("click", () => {
    gridBtn.classList.add("active");
    listBtn.classList.remove("active");
    currentView = "grid";
    catalogGrid.className = "catalog-grid view-grid";
  });

  listBtn.addEventListener("click", () => {
    listBtn.classList.add("active");
    gridBtn.classList.remove("active");
    currentView = "list";
    catalogGrid.className = "catalog-grid view-list";
  });

  document.getElementById("btnResetFilters").addEventListener("click", () => {
    document.querySelectorAll(".wear-pill").forEach(p => p.classList.remove("active"));
    const defaultPill = document.querySelector(".wear-pill[data-wear='1-3']");
    if (defaultPill) defaultPill.classList.add("active");
    selectedWearHour = "1-3";

    document.querySelectorAll("#catCheckList input, #scentCheckList input, #featuresCheckList input").forEach(cb => {
      cb.checked = false;
    });

    const defaultCat = document.querySelector("#catCheckList input[value='lingerie']");
    if (defaultCat) defaultCat.checked = true;

    renderCatalog();
    showToast("Фильтры сброшены");
  });

  document.getElementById("searchInput").addEventListener("input", renderCatalog);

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
      compressImage(file, (compressed) => {
        uploadedCompressedPhoto = compressed;
        dropzone.innerText = "✓ Фотография подготовлена";
        dropzone.style.borderColor = "var(--status-success)";
      });
    }
  });

  document.getElementById("navWishlist").addEventListener("click", () => {
    if (wishlist.length === 0) {
      showToast("В избранном пока нет товаров");
      return;
    }
    const grid = document.getElementById("catalogGrid");
    const wishedProducts = products.filter(p => wishlist.includes(p.id));
    grid.innerHTML = wishedProducts.map(p => `
      <div class="lot-card" data-id="${p.id}">
        <div class="card-img-wrapper">
          <img class="card-img" src="${p.img}" alt="${p.title}">
        </div>
        <div class="card-body">
          <div class="card-title">${p.title}</div>
          <div class="card-price">${p.price.toFixed(2)} USDT</div>
        </div>
      </div>
    `).join("");
    document.getElementById("totalFoundLabel").innerText = `Избранное: ${wishedProducts.length} товаров`;
  });

  document.getElementById("navCatalog").addEventListener("click", () => {
    renderCatalog();
  });

  document.getElementById("navProfile").addEventListener("click", () => {
    showToast("Настройки профиля будут доступны в следующем обновлении");
  });

  document.getElementById("headerAvatar").addEventListener("click", () => {
    showToast("Профиль: DarkLace (Верифицированный аккаунт)");
  });

  document.getElementById("btnPromoMore").addEventListener("click", () => {
    showToast("Премиум-доступ: 10 USDT/мес (Открытие всех PPV)");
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
```
