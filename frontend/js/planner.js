// Tab 1: Purchasing Planner & Checklist Logic

const PlannerModule = {
  init() {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('tripDate');
    if (dateInput) dateInput.value = today;
  },

  renderCategories() {
    const container = document.getElementById('plannerCategoryPills');
    if (!container) return;

    let html = `
      <button onclick="PlannerModule.setCategory('all')" 
              class="category-chip flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${Store.selectedPlannerCategory === 'all' ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'}">
        <span class="material-symbols-outlined text-[17px]">apps</span>
        <span>सभी</span>
        <span class="px-1.5 py-0.2 rounded-full ${Store.selectedPlannerCategory === 'all' ? 'bg-white/20 text-on-primary' : 'bg-surface-container text-secondary'} text-[11px] font-bold">${Store.products.length}</span>
      </button>
    `;

    Store.categories.forEach(cat => {
      const isSel = Store.selectedPlannerCategory === cat;
      const count = Store.products.filter(p => p.category === cat).length;
      html += `
        <button onclick="PlannerModule.setCategory('${cat}')" 
                class="category-chip flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${isSel ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'}">
          <span>${cat}</span>
          <span class="px-1.5 py-0.2 rounded-full ${isSel ? 'bg-white/20 text-on-primary' : 'bg-surface-container text-secondary'} text-[11px] font-bold">${count}</span>
        </button>
      `;
    });
    container.innerHTML = html;
  },

  setCategory(cat) {
    Store.selectedPlannerCategory = cat;
    this.renderCategories();
    this.renderTable();
  },

  clearSearch() {
    const input = document.getElementById('plannerSearch');
    if (input) {
      input.value = '';
      document.getElementById('clearPlannerSearchBtn')?.classList.add('hidden');
      this.renderTable();
    }
  },

  filterSearch() {
    const input = document.getElementById('plannerSearch');
    const clearBtn = document.getElementById('clearPlannerSearchBtn');
    if (input.value.trim().length > 0) {
      clearBtn?.classList.remove('hidden');
    } else {
      clearBtn?.classList.add('hidden');
    }
    this.renderTable();
  },

  renderTable() {
    const tbody = document.getElementById('plannerTableBody');
    const cardsContainer = document.getElementById('plannerMobileCards');
    const emptyState = document.getElementById('plannerEmptyState');
    const searchTxt = (document.getElementById('plannerSearch')?.value || '').toLowerCase().trim();

    if (!tbody) return;

    const filtered = Store.products.filter(p => {
      const matchesSearch = !searchTxt ||
        p.name.toLowerCase().includes(searchTxt) ||
        (p.category && p.category.toLowerCase().includes(searchTxt)) ||
        (p.notes && p.notes.toLowerCase().includes(searchTxt));

      const matchesCat = Store.selectedPlannerCategory === 'all' || p.category === Store.selectedPlannerCategory;
      return matchesSearch && matchesCat;
    });

    const countBadge = document.getElementById('plannerTotalCountBadge');
    if (countBadge) countBadge.innerText = `${filtered.length} सामान`;

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      if (cardsContainer) cardsContainer.innerHTML = '';
      emptyState?.classList.remove('hidden');
      return;
    }
    emptyState?.classList.add('hidden');

    let rowsHtml = '';
    let cardsHtml = '';

    filtered.forEach(p => {
      Store.initPlannerItem(p.id);
      const state = Store.plannerState[p.id];
      const isChecked = state.checked;
      const qty = state.qty || 1;
      const subtotalP = (p.purchase_price * qty).toFixed(2);
      const subtotalS = (p.selling_price * qty).toFixed(2);
      const profit = (subtotalS - subtotalP).toFixed(2);
      const margin = p.selling_price > 0 ? ((p.profit_per_unit / p.selling_price) * 100).toFixed(1) : 0;
      const subQty = p.sub_quantity || 1;
      const subUnit = p.sub_unit || 'पीस';
      const unitBuy = (p.unit_purchase_price || (p.purchase_price / subQty)).toFixed(2);

      // 1. Desktop Table Row
      rowsHtml += `
        <tr class="${isChecked ? 'row-checked bg-primary-fixed/10' : ''} hover:bg-surface-container/60 transition-colors">
          <td style="text-align: center; padding: 12px 8px;">
            <input type="checkbox" 
              onchange="PlannerModule.toggleCheck(${p.id}, this.checked)" 
              ${isChecked ? 'checked' : ''} 
              style="width: 20px; height: 20px; cursor: pointer; accent-color: var(--primary);">
          </td>
          <td style="padding: 12px 10px;">
            <div style="font-weight: 700; color: var(--on-surface); font-size: 14px;">
              ${p.name}
              <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold" style="margin-left: 6px;">${p.unit || 'पेटी'}</span>
            </div>
            <div style="font-size: 11px; color: var(--secondary); margin-top: 2px;">
              1 पैक = <strong>${subQty} ${subUnit}</strong>
              ${p.retail_selling_price ? ` | फुटकर भाव: <strong style="color: var(--primary);">₹${p.retail_selling_price.toFixed(2)} /${subUnit}</strong>` : ''}
            </div>
          </td>
          <td style="padding: 12px 10px;">
            <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-surface-container text-secondary text-xs font-semibold">${p.category || 'सामान्य'}</span>
          </td>
          <td style="text-align: right; padding: 12px 10px;">
            <div style="font-weight: 700; color: var(--on-surface);">₹${p.purchase_price.toFixed(2)}</div>
            <div style="font-size: 11px; color: var(--secondary);">₹${unitBuy} /${subUnit}</div>
          </td>
          <td style="text-align: right; padding: 12px 10px;">
            <div style="font-weight: 700; color: var(--on-surface);">₹${p.selling_price.toFixed(2)}</div>
            <div style="font-size: 11px; color: var(--primary); font-weight: 600;">₹${(p.retail_selling_price || 0).toFixed(2)} /${subUnit}</div>
          </td>
          <td style="text-align: center; padding: 12px 10px;">
            <div class="inline-flex items-center gap-1.5 bg-surface-container-low rounded-xl p-1 border border-outline-variant/40">
              <button class="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface font-bold flex items-center justify-center hover:bg-surface-container active:scale-95 shadow-sm" onclick="PlannerModule.adjustQty(${p.id}, -1)">−</button>
              <input type="number" min="0.1" step="any" value="${qty}" onchange="PlannerModule.setQty(${p.id}, this.value)" class="w-14 text-center font-bold bg-transparent text-on-surface text-sm outline-none">
              <button class="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface font-bold flex items-center justify-center hover:bg-surface-container active:scale-95 shadow-sm" onclick="PlannerModule.adjustQty(${p.id}, 1)">+</button>
            </div>
          </td>
          <td style="text-align: right; font-weight: 800; font-size: 14px; color: var(--on-surface); padding: 12px 10px;">
            ₹${subtotalP}
          </td>
          <td style="text-align: right; padding: 12px 10px;">
            <span style="font-weight: 800; color: var(--primary);">+₹${profit}</span>
            <span class="inline-flex items-center px-1.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[10px] font-bold" style="margin-left: 4px;">${margin}%</span>
          </td>
        </tr>
      `;

      // 2. Dedicated Vernacular Mobile Item Card (From Design _4 & _8)
      cardsHtml += `
        <div class="item-card bg-surface-container-lowest rounded-xl p-3.5 shadow-sm transition-all duration-200 border border-outline-variant/30 ${isChecked ? 'ring-1 ring-primary/40' : 'opacity-85'}" data-category="${p.category || 'all'}">
          <div class="flex items-start gap-3">
            <button class="check-toggle mt-1 w-8 h-8 rounded-xl flex items-center justify-center ${isChecked ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container text-transparent'} flex-shrink-0 active:scale-90 transition-transform cursor-pointer" onclick="PlannerModule.toggleCheck(${p.id}, ${!isChecked})" type="button">
              <span class="material-symbols-outlined text-[20px] font-bold">check</span>
            </button>
            
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-1">
                <h2 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">${p.name}</h2>
                <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-[11px] font-bold flex-shrink-0">${p.unit || 'थोक पेटी'}</span>
              </div>
              <p class="font-body-sm text-body-sm text-secondary mt-0.5">
                ${qty} ${p.unit || 'पेटी'} (कुल ${qty * subQty} ${subUnit}) • भाव ₹${unitBuy}/${subUnit}
              </p>

              <!-- Wholesale cost vs projected profit highlight box -->
              <div class="flex items-center justify-between mt-3 pt-2 bg-surface-container-low rounded-xl px-3 py-2 border border-outline-variant/20">
                <div>
                  <span class="font-label-sm text-[11px] text-secondary block">थोक खरीद मूल्य</span>
                  <span class="font-headline-sm text-headline-sm text-on-surface font-extrabold">₹${subtotalP}</span>
                </div>
                <div class="text-right">
                  <span class="font-label-sm text-[11px] text-primary font-semibold block">अनुमानित लाभ</span>
                  <span class="font-label-lg text-label-lg text-primary font-bold">+₹${profit} <span class="font-label-sm text-[11px]">(${margin}%)</span></span>
                </div>
              </div>

              <!-- Quantity Stepper Controls -->
              <div class="flex items-center justify-between mt-2.5">
                <span class="font-label-sm text-xs text-on-surface-variant font-medium">${p.unit || 'पेटी'} संख्या:</span>
                <div class="flex items-center gap-2 bg-surface-container-low rounded-xl p-1 border border-outline-variant/30">
                  <button class="stepper-minus w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold shadow-sm active:bg-surface-container" onclick="PlannerModule.adjustQty(${p.id}, -1)" type="button">−</button>
                  <span class="item-qty font-label-lg text-label-lg text-on-surface font-bold px-2">${qty}</span>
                  <button class="stepper-plus w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold shadow-sm active:bg-surface-container" onclick="PlannerModule.adjustQty(${p.id}, 1)" type="button">+</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    tbody.innerHTML = rowsHtml;
    if (cardsContainer) cardsContainer.innerHTML = cardsHtml;
  },

  toggleCheck(id, checked) {
    Store.initPlannerItem(id);
    Store.plannerState[id].checked = checked;
    this.updateSummary();
    this.renderTable();
  },

  adjustQty(id, delta) {
    Store.initPlannerItem(id);
    let newQty = Math.max(1, (Store.plannerState[id].qty || 1) + delta);
    Store.plannerState[id].qty = newQty;
    Store.plannerState[id].checked = true;
    this.updateSummary();
    this.renderTable();
  },

  setQty(id, val) {
    let num = parseFloat(val);
    if (isNaN(num) || num <= 0) num = 1;
    Store.initPlannerItem(id);
    Store.plannerState[id].qty = num;
    Store.plannerState[id].checked = true;
    this.updateSummary();
    this.renderTable();
  },

  selectAll(checked) {
    Store.products.forEach(p => {
      Store.initPlannerItem(p.id);
      Store.plannerState[p.id].checked = checked;
    });
    this.renderTable();
    this.updateSummary();
  },

  updateSummary() {
    let selectedCount = 0;
    let totalPurchase = 0;
    let totalSelling = 0;

    Store.products.forEach(p => {
      const state = Store.plannerState[p.id];
      if (state && state.checked) {
        selectedCount++;
        const qty = state.qty || 1;
        totalPurchase += (p.purchase_price * qty);
        totalSelling += (p.selling_price * qty);
      }
    });

    const totalProfit = totalSelling - totalPurchase;
    const margin = totalSelling > 0 ? ((totalProfit / totalSelling) * 100).toFixed(1) : '0';
    const totalItems = Store.products.length;
    const pct = totalItems > 0 ? Math.round((selectedCount / totalItems) * 100) : 0;

    // Bottom Sticky Bar Elements
    const countEl = document.getElementById('barSelectedCount');
    const costEl = document.getElementById('barPurchaseCost');
    const profitEl = document.getElementById('barProfit');

    if (countEl) countEl.innerText = `${selectedCount} सामान`;
    if (costEl) costEl.innerText = `₹${Math.round(totalPurchase).toLocaleString('en-IN')}`;
    if (profitEl) profitEl.innerText = `+₹${Math.round(totalProfit).toLocaleString('en-IN')}`;

    // Top Summary Card Elements (from Design _4 & _8)
    const topCostEl = document.getElementById('totalCostDisplay');
    const topProfitEl = document.getElementById('totalProfitDisplayTop');
    const topMarginEl = document.getElementById('totalMarginBadge');
    const progText = document.getElementById('progressText');
    const progPct = document.getElementById('progressPercent');
    const progBar = document.getElementById('progressBar');

    if (topCostEl) topCostEl.innerText = `₹${Math.round(totalPurchase).toLocaleString('en-IN')}`;
    if (topProfitEl) topProfitEl.innerText = `+₹${Math.round(totalProfit).toLocaleString('en-IN')}`;
    if (topMarginEl) topMarginEl.innerText = `+${margin}% मार्जिन`;
    if (progText) progText.innerText = `${selectedCount}/${totalItems} सामान टिक किए गए`;
    if (progPct) progPct.innerText = `${pct}% तैयार`;
    if (progBar) progBar.style.width = `${pct}%`;

    const saveBtn = document.getElementById('saveTripBtn');
    if (saveBtn) {
      saveBtn.disabled = selectedCount === 0;
      saveBtn.style.opacity = selectedCount === 0 ? '0.6' : '1';
    }
  },

  openBillModal() {
    const today = document.getElementById('tripDate')?.value || new Date().toISOString().split('T')[0];
    const mandi = document.getElementById('tripTitle')?.value || 'सदर मंडी खरीदारी';

    const slipDate = document.getElementById('billSlipDate');
    const slipTitle = document.getElementById('billSlipTitle');
    if (slipDate) slipDate.innerText = today;
    if (slipTitle) slipTitle.innerText = mandi;

    const tbody = document.getElementById('billModalTableBody');
    if (!tbody) return;

    let html = '';
    let itemsCount = 0;
    let totalPurchase = 0;
    let totalSelling = 0;

    Store.products.forEach(p => {
      const state = Store.plannerState[p.id];
      if (state && state.checked) {
        itemsCount++;
        const qty = parseFloat(state.qty) || 1;
        const subtotalP = p.purchase_price * qty;
        const subtotalS = p.selling_price * qty;
        const profit = subtotalS - subtotalP;

        totalPurchase += subtotalP;
        totalSelling += subtotalS;

        html += `
          <tr class="border-b border-outline-variant/30">
            <td class="py-2.5 px-2 text-left">
              <strong class="text-on-surface font-bold text-xs">${p.name}</strong>
              <div class="text-[11px] text-secondary mt-0.5">
                ${p.unit || 'पेटी'} (${p.sub_quantity || 1} ${p.sub_unit || 'पीस'})
              </div>
            </td>
            <td class="py-2.5 px-2 text-center font-bold text-on-surface text-xs">
              ${qty}
            </td>
            <td class="py-2.5 px-2 text-right text-secondary text-xs">
              ₹${p.purchase_price.toFixed(2)}
            </td>
            <td class="py-2.5 px-2 text-right font-extrabold text-on-surface text-xs">
              ₹${subtotalP.toFixed(2)}
            </td>
            <td class="py-2.5 px-2 text-right text-secondary text-xs">
              ₹${subtotalS.toFixed(2)}
            </td>
            <td class="py-2.5 px-2 text-right font-extrabold text-primary text-xs">
              +₹${profit.toFixed(2)}
            </td>
          </tr>
        `;
      }
    });

    if (itemsCount === 0) {
      html = `
        <tr>
          <td colspan="6" class="py-8 px-3 text-center text-secondary">
            <div class="text-3xl mb-2">📋</div>
            <strong class="text-on-surface font-bold text-sm block mb-1">कोई सामान चुना नहीं गया है</strong>
            <span class="text-xs text-secondary">
              कृपया पहले चेकलिस्ट में सामान के आगे दिए टिक पर क्लिक करके सामान चुनें।
            </span>
          </td>
        </tr>
      `;
    }

    tbody.innerHTML = html;

    const totalProfit = totalSelling - totalPurchase;
    const marginPercent = totalSelling > 0 ? ((totalProfit / totalSelling) * 100).toFixed(1) : 0;

    const itemsCountEl = document.getElementById('billTotalItemsCount');
    const pCostEl = document.getElementById('billTotalPurchaseCost');
    const sValueEl = document.getElementById('billTotalSellingValue');
    const profitEl = document.getElementById('billTotalProfit');
    const marginEl = document.getElementById('billMarginPercent');

    if (itemsCountEl) itemsCountEl.innerText = `${itemsCount} प्रकार का सामान`;
    if (pCostEl) pCostEl.innerText = `₹${totalPurchase.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (sValueEl) sValueEl.innerText = `₹${totalSelling.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (profitEl) profitEl.innerText = `+₹${totalProfit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (marginEl) marginEl.innerText = `${marginPercent}% मार्जिन`;

    const modal = document.getElementById('billModal');
    if (modal) modal.classList.remove('hidden');
  },

  closeBillModal() {
    const modal = document.getElementById('billModal');
    if (modal) modal.classList.add('hidden');
  },

  getSelectedItemsBillData() {
    const today = document.getElementById('tripDate')?.value || new Date().toISOString().split('T')[0];
    const mandi = document.getElementById('tripTitle')?.value || 'सदर मंडी खरीदारी';

    const items = [];
    let totalPurchase = 0;
    let totalSelling = 0;

    Store.products.forEach(p => {
      const state = Store.plannerState[p.id];
      if (state && state.checked) {
        const qty = parseFloat(state.qty) || 1;
        const subtotalP = p.purchase_price * qty;
        const subtotalS = p.selling_price * qty;
        const profit = subtotalS - subtotalP;

        totalPurchase += subtotalP;
        totalSelling += subtotalS;

        items.push({
          name: p.name,
          unit: p.unit || 'पेटी',
          sub_info: `${p.sub_quantity || 1} ${p.sub_unit || 'पीस'}`,
          quantity: qty,
          purchase_price: p.purchase_price,
          selling_price: p.selling_price,
          subtotal_purchase: subtotalP,
          subtotal_selling: subtotalS,
          profit: profit
        });
      }
    });

    const totalProfit = totalSelling - totalPurchase;
    const margin = totalSelling > 0 ? parseFloat(((totalProfit / totalSelling) * 100).toFixed(1)) : 0;

    return {
      trip_date: today,
      title: mandi,
      items: items,
      total_items: items.length,
      total_purchase: totalPurchase,
      total_selling: totalSelling,
      total_profit: totalProfit,
      margin_percent: margin
    };
  },

  printBill() {
    const data = this.getSelectedItemsBillData();
    if (data.items.length === 0) {
      App.showToast('कृपया पहले चेकलिस्ट में सामान चुनें', 'warning');
      return;
    }
    const html = PrintHelper.generateReceiptHtml(data);
    PrintHelper.printHtml(html);
  },

  shareWhatsApp() {
    const data = this.getSelectedItemsBillData();
    if (data.items.length === 0) {
      App.showToast('कृपया पहले चेकलिस्ट में सामान चुनें', 'warning');
      return;
    }
    PrintHelper.shareWhatsApp(data);
  },

  copyBillText() {
    const data = this.getSelectedItemsBillData();
    if (data.items.length === 0) {
      App.showToast('कृपया पहले चेकलिस्ट में सामान चुनें', 'warning');
      return;
    }
    PrintHelper.copyText(data);
  },

  shareMobile() {
    const data = this.getSelectedItemsBillData();
    if (data.items.length === 0) {
      App.showToast('कृपया पहले चेकलिस्ट में सामान चुनें', 'warning');
      return;
    }
    PrintHelper.shareMobile(data);
  },

  exportSelectedToCSV() {
    const selectedProducts = [];
    Store.products.forEach(p => {
      const state = Store.plannerState[p.id];
      if (state && state.checked) {
        selectedProducts.push(p);
      }
    });

    if (selectedProducts.length === 0) {
      App.showToast('कृपया पहले मंडी लिस्ट में सामान टिक करें', 'warning');
      return;
    }

    const today = document.getElementById('tripDate')?.value || new Date().toISOString().split('T')[0];
    const csvContent = CSVHelper.generateCSV(selectedProducts);
    CSVHelper.downloadCSV(csvContent, `mandi-list-${today}.csv`);
    App.showToast(`✓ चुने गए ${selectedProducts.length} सामान की CSV डाउनलोड हो रही है!`);
  },

  async saveTrip() {
    const tripDate = document.getElementById('tripDate').value;
    const title = document.getElementById('tripTitle').value.trim() || 'मंडी खरीदारी';

    const selectedItems = [];
    Store.products.forEach(p => {
      const state = Store.plannerState[p.id];
      if (state && state.checked) {
        selectedItems.push({
          product_id: p.id,
          product_name: p.name,
          category: p.category || 'किराना',
          quantity: state.qty || 1,
          unit: p.unit || 'पेटी',
          purchase_price: p.purchase_price,
          selling_price: p.selling_price
        });
      }
    });

    if (selectedItems.length === 0) {
      App.showToast('कृपया पहले सामान चेकलिस्ट में चुनें', 'warning');
      return;
    }

    try {
      const payload = {
        trip_date: tripDate,
        title: title,
        items: selectedItems
      };
      await API.saveTrip(payload);
      App.showToast('खरीदारी का रिकॉर्ड सफलतापूर्वक सुरक्षित हो गया!', 'success');
      await HistoryModule.load();
      await App.refreshProducts();
    } catch (err) {
      App.showToast('रिकॉर्ड सेव नहीं हो सका: ' + err.message, 'error');
    }
  }
};

if (typeof window !== 'undefined') {
  window.PlannerModule = PlannerModule;
}
