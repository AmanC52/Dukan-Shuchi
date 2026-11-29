// Main Application Orchestrator & Utility Modules

const App = {
  async init() {
    this.initTheme();
    PlannerModule.init();
    CalculatorModule.init();
    await this.refreshProducts();
    await this.refreshCategories();
    await HistoryModule.load();
    this.registerPWA();
  },

  initTheme() {
    const saved = localStorage.getItem('dukan_theme') || 'light';
    const isDark = saved === 'dark';
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    this.updateThemeUI(isDark);
  },

  toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('dukan_theme', isDark ? 'dark' : 'light');
    this.updateThemeUI(isDark);
    this.showToast(isDark ? '🌙 डार्क मोड सक्रिय' : '☀️ लाइट मोड सक्रिय');
  },

  updateThemeUI(isDark) {
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.innerHTML = isDark
        ? '<span class="material-symbols-outlined text-[20px] text-primary">light_mode</span><span class="text-xs font-bold text-on-surface hidden sm:inline">दिन</span>'
        : '<span class="material-symbols-outlined text-[20px] text-primary">dark_mode</span><span class="text-xs font-bold text-on-surface hidden sm:inline">रात</span>';
    }
  },

  registerPWA() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
          .then(reg => console.log('PWA ServiceWorker registered:', reg.scope))
          .catch(err => console.log('PWA ServiceWorker registration failed:', err));
      });
    }
  },

  async refreshProducts() {
    try {
      Store.products = await API.getProducts();
      Store.products.forEach(p => Store.initPlannerItem(p.id));
      PlannerModule.renderTable();
      PlannerModule.updateSummary();
      InventoryModule.renderTable();
    } catch (err) {
      this.showToast('सामान लोड करने में समस्या आई', 'error');
    }
  },

  async refreshCategories() {
    try {
      Store.categories = await API.getCategories();
      PlannerModule.renderCategories();
      InventoryModule.renderDropdown();
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  },

  switchTab(tab) {
    Store.currentTab = tab;

    // Toggle Tab Containers
    document.querySelectorAll('.tab-content').forEach(el => {
      el.classList.add('hidden');
    });

    // Reset Desktop Buttons
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.classList.remove('active-tab');
    });

    // Reset Mobile Nav Icons
    ['calculator', 'planner', 'inventory', 'history', 'reports'].forEach(t => {
      const mobBtn = document.getElementById(`mobileNav-${t}`);
      if (mobBtn) {
        mobBtn.classList.remove('active');
        mobBtn.classList.remove('text-primary');
        mobBtn.classList.remove('bg-primary-fixed/20');
        mobBtn.classList.add('text-on-surface-variant');
      }
      const deskBtn = document.getElementById(`tabBtn-${t}`);
      if (deskBtn) deskBtn.classList.remove('active-tab');
    });

    const activeTabEl = document.getElementById(`tab-${tab}`);
    if (activeTabEl) {
      activeTabEl.classList.remove('hidden');
    }

    const activeBtn = document.getElementById(`tabBtn-${tab}`);
    if (activeBtn) {
      activeBtn.classList.add('active-tab');
    }

    const activeMobBtn = document.getElementById(`mobileNav-${tab}`);
    if (activeMobBtn) {
      activeMobBtn.classList.add('active');
      activeMobBtn.classList.remove('text-on-surface-variant');
      activeMobBtn.classList.add('text-primary');
      activeMobBtn.classList.add('bg-primary-fixed/20');
    }

    // Toggle Sticky Planner Bar (only visible on planner tab)
    const bottomBar = document.getElementById('plannerBottomBar');
    if (bottomBar) {
      if (tab === 'planner') {
        bottomBar.classList.remove('hidden');
      } else {
        bottomBar.classList.add('hidden');
      }
    }

    // Tab-specific Actions
    if (tab === 'history') {
      HistoryModule.load();
    } else if (tab === 'reports') {
      ReportsModule.load();
    } else if (tab === 'inventory') {
      InventoryModule.renderTable();
    } else if (tab === 'calculator') {
      CalculatorModule.calculate();
    }
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type} flex items-center gap-2 px-4 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface font-label-md text-label-md shadow-xl transition-all duration-300`;
    toast.innerHTML = `
      <span class="material-symbols-outlined text-[18px] text-primary">check_circle</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        if (typeof toast.remove === 'function') {
          toast.remove();
        } else if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 2800);
  }
};

// Global shortcuts for HTML onclick handlers
function switchTab(tab) { App.switchTab(tab); }
function toggleTheme() { App.toggleTheme(); }
function filterPlannerItems() { PlannerModule.filterSearch(); }
function clearPlannerSearch() { PlannerModule.clearSearch(); }
function selectAllPlanner(checked) { PlannerModule.selectAll(checked); }
function openAddProductModal() { InventoryModule.openAddModal(); }
function openEditProductModal(id) { InventoryModule.openEditModal(id); }
function closeProductModal() { InventoryModule.closeModal(); }
function handleProductSubmit(e) { InventoryModule.handleSubmit(e); }
function calculateModalProfit() { InventoryModule.calculateModalProfit(); }
function filterInventoryItems() { InventoryModule.renderTable(); }
function openBillBreakdownModal() { PlannerModule.openBillModal(); }
function closeBillBreakdownModal() { PlannerModule.closeBillModal(); }
function saveCurrentTrip() { PlannerModule.saveTrip(); }
function filterHistoryList() { HistoryModule.filter(); }
function openHistoryDetailModal(id) { HistoryModule.openDetailModal(id); }
function closeHistoryDetailModal() { HistoryModule.closeDetailModal(); }
function reorderHistoryTrip() { HistoryModule.reorderTrip(); }
function deleteActiveHistoryTrip() { HistoryModule.deleteTrip(); }

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
