// Tab 2: Inventory / Product CRUD & Mobile Cards Logic

const InventoryModule = {
  currentSort: 'margin',
  pendingCsvProducts: [],

  renderDropdown() {
    const invSelect = document.getElementById('inventoryCategoryFilter');
    if (!invSelect) return;
    let options = `<option value="all">सभी श्रेणियां</option>`;
    Store.categories.forEach(cat => {
      options += `<option value="${cat}">${cat}</option>`;
    });
    invSelect.innerHTML = options;

    const datalist = document.getElementById('categoriesDatalist');
    if (datalist) {
      datalist.innerHTML = Store.categories.map(c => `<option value="${c}">`).join('');
    }
  },

  setSort(sortType, label) {
    this.currentSort = sortType;
    const labelEl = document.getElementById('currentSortLabel');
    if (labelEl && label) labelEl.innerText = label;
    const menu = document.getElementById('sortMenu');
    if (menu) menu.classList.add('hidden');
    this.renderTable();
  },

  toggleSortMenu() {
    const menu = document.getElementById('sortMenu');
    if (menu) menu.classList.toggle('hidden');
  },

  addToMandiList(productId) {
    Store.initPlannerItem(productId);
    Store.plannerState[productId].checked = true;
    Store.plannerState[productId].qty = Math.max(1, Store.plannerState[productId].qty || 1);
    PlannerModule.renderTable();
    PlannerModule.updateSummary();
    const prod = Store.products.find(p => p.id === productId);
    App.showToast(`"${prod ? prod.name : 'सामान'}" मंडी लिस्ट में जोड़ दिया गया!`);
  },

  renderTable() {
    const tbody = document.getElementById('inventoryTableBody');
    const cardsContainer = document.getElementById('inventoryMobileCards');

    const searchTxt = (document.getElementById('inventorySearch')?.value || '').toLowerCase().trim();
    const catFilter = document.getElementById('inventoryCategoryFilter')?.value || 'all';

    let filtered = Store.products.filter(p => {
      const matchesSearch = !searchTxt ||
        p.name.toLowerCase().includes(searchTxt) ||
        (p.category && p.category.toLowerCase().includes(searchTxt)) ||
        (p.notes && p.notes.toLowerCase().includes(searchTxt)) ||
        (p.unit && p.unit.toLowerCase().includes(searchTxt));
      const matchesCat = catFilter === 'all' || p.category === catFilter;
      return matchesSearch && matchesCat;
    });

    // Apply sorting
    if (this.currentSort === 'margin') {
      filtered.sort((a, b) => (b.margin_percent || 0) - (a.margin_percent || 0));
    } else if (this.currentSort === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name, 'hi'));
    } else if (this.currentSort === 'retail') {
      filtered.sort((a, b) => (b.retail_selling_price || 0) - (a.retail_selling_price || 0));
    }

    let tableHtml = '';
    let cardsHtml = '';

    filtered.forEach(p => {
      const subQty = p.sub_quantity || 1;
      const subUnit = p.sub_unit || 'पीस';
      const unitBuy = p.unit_purchase_price ? p.unit_purchase_price.toFixed(2) : (p.purchase_price / subQty).toFixed(2);
      const retailSell = (p.retail_selling_price || 0).toFixed(2);
      const unitProfit = p.unit_profit ? p.unit_profit.toFixed(2) : (retailSell - unitBuy).toFixed(2);
      const totalProfit = (p.total_profit_per_pack || (p.selling_price - p.purchase_price)).toFixed(2);
      const margin = p.margin_percent || 0;

      // 1. Desktop Table Row
      tableHtml += `
        <tr class="hover:bg-surface-container/60 transition-colors">
          <td style="color: var(--secondary); font-family: monospace; font-size: 11px;">#${p.id}</td>
          <td>
            <strong style="color: var(--on-surface); font-size: 14px;">${p.name}</strong>
            ${p.notes ? `<div style="font-size: 11px; color: var(--secondary); margin-top: 2px;">${p.notes}</div>` : ''}
          </td>
          <td>
            <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-surface-container text-secondary text-xs font-semibold">${p.category || 'सामान्य'}</span>
          </td>
          <td>
            <strong style="color: var(--on-surface);">${p.unit || 'पेटी'}</strong>
            <div style="font-size: 11px; color: var(--primary); font-weight: 700; margin-top: 2px;">
              1 पैक = ${subQty} ${subUnit}
            </div>
          </td>
          <td style="text-align: right;">
            <div style="font-weight: 800; color: var(--on-surface);">₹${p.purchase_price.toFixed(2)}</div>
            <div style="font-size: 10px; color: var(--secondary);">₹${unitBuy} /${subUnit}</div>
          </td>
          <td style="text-align: right;">
            <div style="font-weight: 800; color: var(--on-surface);">₹${retailSell} <span style="font-size: 10px; color: var(--secondary); font-weight: normal;">/${subUnit}</span></div>
            <div style="font-size: 10px; color: var(--secondary);">कुल ₹${p.selling_price.toFixed(2)}</div>
          </td>
          <td style="text-align: right;">
            <span style="font-weight: 800; color: var(--primary);">+₹${unitProfit}</span>
            <div style="font-size: 10px; color: var(--secondary);">प्रति ${subUnit}</div>
          </td>
          <td style="text-align: right;">
            <div style="font-weight: 800; color: var(--primary);">+₹${totalProfit}</div>
            <span class="inline-flex items-center px-1.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[10px] font-bold" style="margin-top: 2px;">+${margin}% मार्जिन</span>
          </td>
          <td style="text-align: center;">
            <div style="display: flex; gap: 6px; justify-content: center;">
              <button onclick="InventoryModule.openEditModal(${p.id})" class="p-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-bold transition-all" title="एडिट करें">
                <span class="material-symbols-outlined text-[16px]">edit</span>
              </button>
              <button onclick="InventoryModule.addToMandiList(${p.id})" class="p-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed text-xs font-bold transition-all" title="मंडी लिस्ट में जोड़ें">
                <span class="material-symbols-outlined text-[16px]">add_shopping_cart</span>
              </button>
              <button onclick="InventoryModule.deleteProduct(${p.id}, '${p.name.replace(/'/g, "\\'")}')" class="p-1.5 rounded-lg bg-error-container text-on-error-container text-xs font-bold transition-all" title="डिलीट करें">
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            </div>
          </td>
        </tr>
      `;

      // 2. Dedicated Vernacular Mobile Product Card (From Design _1 & _7)
      cardsHtml += `
        <article class="product-card flex flex-col bg-surface-container-lowest rounded-xl shadow-sm p-3.5 gap-space-sm transition-all border border-outline-variant/30" data-category="${p.category || 'all'}">
          <!-- Top Row: Name, Unit Badge, Margin Badge -->
          <div class="flex items-start gap-3">
            <div class="w-12 h-12 rounded-xl bg-primary-fixed/30 text-primary flex items-center justify-center flex-shrink-0 font-bold">
              <span class="material-symbols-outlined text-[24px]">storefront</span>
            </div>
            <div class="flex flex-col flex-1 min-w-0">
              <div class="flex items-start justify-between gap-1">
                <h3 class="font-headline-sm text-headline-sm text-on-surface font-bold truncate">${p.name}</h3>
                <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-[11px] font-bold whitespace-nowrap">
                  +${margin}% मार्जिन
                </span>
              </div>
              <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span class="inline-flex items-center px-1.5 py-0.5 rounded bg-surface-container text-secondary text-[11px] font-semibold">${p.category || 'सामान्य'}</span>
                <span class="text-secondary text-xs">•</span>
                <span class="font-body-sm text-xs text-on-surface-variant font-medium">1 ${p.unit || 'पेटी'} = ${subQty} ${subUnit}</span>
              </div>
            </div>
          </div>

          <!-- Pricing & Profit Matrix Grid -->
          <div class="grid grid-cols-2 gap-2 bg-surface-container-low rounded-xl p-2.5 border border-outline-variant/20 mt-1">
            <!-- Wholesale side -->
            <div class="flex flex-col bg-surface-container-lowest rounded-lg p-2 shadow-xs">
              <div class="flex items-center justify-between">
                <span class="inline-flex items-center px-1.5 py-0.2 rounded bg-surface-container text-secondary font-label-sm text-[10px] font-bold">थोक पेटी</span>
                <span class="font-body-sm text-[11px] text-secondary font-medium">₹${unitBuy}/${subUnit}</span>
              </div>
              <span class="font-headline-sm text-headline-sm text-on-surface font-extrabold mt-1">₹${p.purchase_price.toFixed(2)}</span>
            </div>

            <!-- Retail side -->
            <div class="flex flex-col bg-surface-container-lowest rounded-lg p-2 shadow-xs">
              <div class="flex items-center justify-between">
                <span class="inline-flex items-center px-1.5 py-0.2 rounded bg-primary-fixed/60 text-primary font-label-sm text-[10px] font-bold">फुटकर रेट</span>
                <span class="font-body-sm text-[11px] text-primary font-bold">+₹${totalProfit}/पेटी</span>
              </div>
              <span class="font-headline-sm text-headline-sm text-primary font-extrabold mt-1">₹${retailSell}<span class="font-body-sm text-[11px] font-normal text-secondary">/${subUnit}</span></span>
            </div>
          </div>

          <!-- Quick Action Buttons -->
          <div class="flex items-center gap-2 pt-1">
            <button class="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-xs font-bold active:scale-95 transition-transform" onclick="InventoryModule.openEditModal(${p.id})" type="button">
              <span class="material-symbols-outlined text-[17px]">edit</span>
              <span>एडिट रेट</span>
            </button>
            <button class="flex-1 h-10 flex items-center justify-center gap-1.5 rounded-xl bg-primary text-on-primary font-label-md text-xs font-bold active:scale-95 transition-transform shadow-xs" onclick="InventoryModule.addToMandiList(${p.id})" type="button">
              <span class="material-symbols-outlined text-[17px]">add_shopping_cart</span>
              <span>मंडी लिस्ट में</span>
            </button>
            <button class="w-10 h-10 flex items-center justify-center rounded-xl bg-error-container text-on-error-container active:scale-95 transition-transform" onclick="InventoryModule.deleteProduct(${p.id}, '${p.name.replace(/'/g, "\\'")}')" title="हटाएं" type="button">
              <span class="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </div>
        </article>
      `;
    });

    if (tbody) tbody.innerHTML = tableHtml;
    if (cardsContainer) cardsContainer.innerHTML = cardsHtml;
  },

  openAddModal() {
    document.getElementById('productForm').reset();
    document.getElementById('editProductId').value = '';
    document.getElementById('productModalTitle').innerText = '+ नया सामान जोड़ें';

    this.calculateModalProfit();
    document.getElementById('productModal').classList.remove('hidden');
  },

  openEditModal(id) {
    const prod = Store.products.find(p => p.id === id);
    if (!prod) return;

    document.getElementById('editProductId').value = prod.id;
    document.getElementById('productModalTitle').innerText = '✏️ सामान एडिट करें: ' + prod.name;

    document.getElementById('prodName').value = prod.name;
    document.getElementById('prodCategory').value = prod.category || '';
    document.getElementById('prodUnit').value = prod.unit || 'पेटी';
    document.getElementById('prodSubQuantity').value = prod.sub_quantity || 1;
    document.getElementById('prodSubUnit').value = prod.sub_unit || 'पीस';
    document.getElementById('prodPurchasePrice').value = prod.purchase_price;
    document.getElementById('prodRetailSellingPrice').value = prod.retail_selling_price || (prod.selling_price / (prod.sub_quantity || 1));
    document.getElementById('prodNotes').value = prod.notes || '';

    this.calculateModalProfit();
    document.getElementById('productModal').classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('productModal').classList.add('hidden');
  },

  calculateModalProfit() {
    const subQty = Math.max(1, parseFloat(document.getElementById('prodSubQuantity')?.value) || 1);
    const subUnit = document.getElementById('prodSubUnit')?.value || 'पीस';
    const pPrice = parseFloat(document.getElementById('prodPurchasePrice')?.value) || 0;
    const retailPrice = parseFloat(document.getElementById('prodRetailSellingPrice')?.value) || 0;

    const unitBuy = pPrice / subQty;
    const unitProfit = retailPrice - unitBuy;
    const totalSelling = retailPrice * subQty;
    const totalProfit = totalSelling - pPrice;
    const margin = totalSelling > 0 ? ((totalProfit / totalSelling) * 100).toFixed(1) : 0;

    const uBuyEl = document.getElementById('modalUnitPurchasePreview');
    const uProfitEl = document.getElementById('modalUnitProfitPreview');
    const tSellEl = document.getElementById('modalTotalSellingPreview');
    const tProfitEl = document.getElementById('modalTotalProfitPreview');
    const marginEl = document.getElementById('modalMarginPreview');

    if (uBuyEl) uBuyEl.innerText = `₹${unitBuy.toFixed(2)} /${subUnit}`;
    if (uProfitEl) {
      uProfitEl.innerText = `${unitProfit >= 0 ? '+' : ''}₹${unitProfit.toFixed(2)} /${subUnit}`;
      uProfitEl.style.color = unitProfit >= 0 ? 'var(--primary)' : 'var(--error)';
    }
    if (tSellEl) tSellEl.innerText = `₹${totalSelling.toFixed(2)}`;
    if (tProfitEl) {
      tProfitEl.innerText = `${totalProfit >= 0 ? '+' : ''}₹${totalProfit.toFixed(2)}`;
      tProfitEl.style.color = totalProfit >= 0 ? 'var(--primary)' : 'var(--error)';
    }
    if (marginEl) {
      marginEl.innerText = `${margin}%`;
      marginEl.style.color = totalProfit >= 0 ? 'var(--primary)' : 'var(--error)';
    }
  },

  async handleSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('editProductId').value;
    const name = document.getElementById('prodName').value.trim();
    const category = document.getElementById('prodCategory').value.trim() || 'सामान्य';
    const unit = document.getElementById('prodUnit').value.trim() || 'पेटी';
    const subQty = parseFloat(document.getElementById('prodSubQuantity').value) || 1;
    const subUnit = document.getElementById('prodSubUnit').value.trim() || 'पीस';
    const purchasePrice = parseFloat(document.getElementById('prodPurchasePrice').value) || 0;
    const retailSellingPrice = parseFloat(document.getElementById('prodRetailSellingPrice').value) || 0;
    const sellingPrice = retailSellingPrice * subQty;
    const notes = document.getElementById('prodNotes').value.trim();

    const payload = {
      name,
      category,
      unit,
      sub_quantity: subQty,
      sub_unit: subUnit,
      purchase_price: purchasePrice,
      retail_selling_price: retailSellingPrice,
      selling_price: sellingPrice,
      notes
    };

    try {
      if (id) {
        await API.updateProduct(id, payload);
        App.showToast('सामान अपडेट हो गया! ✓', 'success');
      } else {
        await API.createProduct(payload);
        App.showToast('नया सामान सफलतापूर्वक जुड़ गया! ✓', 'success');
      }

      this.closeModal();
      await App.refreshProducts();
      await App.refreshCategories();
    } catch (err) {
      App.showToast('त्रुटि: ' + err.message, 'error');
    }
  },

  async deleteProduct(id, name) {
    if (!confirm(`क्या आप वाकई "${name}" को हटाना चाहते हैं?`)) return;

    try {
      await API.deleteProduct(id);
      App.showToast('सामान हटा दिया गया', 'info');
      await App.refreshProducts();
      await App.refreshCategories();
    } catch (err) {
      App.showToast('हटाने में त्रुटि: ' + err.message, 'error');
    }
  },

  // ==================== CSV IMPORT & EXPORT ====================
  openCsvImportModal() {
    this.pendingCsvProducts = [];
    const fileInput = document.getElementById('csvFileInput');
    const previewBox = document.getElementById('csvPreviewContainer');
    const previewList = document.getElementById('csvPreviewList');
    const previewSummary = document.getElementById('csvPreviewSummary');
    const confirmBtn = document.getElementById('confirmCsvImportBtn');

    if (fileInput) fileInput.value = '';
    if (previewBox) previewBox.classList.add('hidden');
    if (previewList) previewList.innerHTML = '';
    if (previewSummary) previewSummary.innerText = '';
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }

    document.getElementById('csvImportModal')?.classList.remove('hidden');
  },

  closeCsvImportModal() {
    document.getElementById('csvImportModal')?.classList.add('hidden');
    this.pendingCsvProducts = [];
  },

  handleCsvFileSelect(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const result = CSVHelper.parseProductsFromCSV(content);
      this.pendingCsvProducts = result.products;

      const previewBox = document.getElementById('csvPreviewContainer');
      const previewSummary = document.getElementById('csvPreviewSummary');
      const previewList = document.getElementById('csvPreviewList');
      const confirmBtn = document.getElementById('confirmCsvImportBtn');

      if (previewBox) previewBox.classList.remove('hidden');

      if (result.products.length === 0) {
        if (previewSummary) {
          previewSummary.innerHTML = `<span class="text-error font-bold">${result.errors[0] || 'कोई मान्य सामान नहीं मिला।'}</span>`;
        }
        if (previewList) previewList.innerHTML = '';
        if (confirmBtn) {
          confirmBtn.disabled = true;
          confirmBtn.classList.add('opacity-50', 'cursor-not-allowed');
        }
        return;
      }

      if (previewSummary) {
        previewSummary.innerHTML = `<span class="text-primary font-bold">✓ ${result.products.length} सामान लोड करने के लिए तैयार हैं!</span>` +
          (result.errors.length > 0 ? `<span class="text-xs text-secondary block mt-0.5">(${result.errors.length} खाली लाइनें छोड़ी गईं)</span>` : '');
      }

      if (previewList) {
        previewList.innerHTML = result.products.slice(0, 6).map((p, idx) => `
          <div class="flex items-center justify-between py-1.5 px-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20 text-xs">
            <div class="min-w-0">
              <strong class="text-on-surface truncate block">${idx + 1}. ${p.name}</strong>
              <span class="text-[10px] text-secondary">${p.category} • ${p.sub_quantity} ${p.sub_unit}/${p.unit}</span>
            </div>
            <div class="text-right flex-shrink-0 ml-2">
              <span class="font-bold text-on-surface block">थोक: ₹${p.purchase_price}</span>
              <span class="text-[10px] text-primary font-bold">फुटकर: ₹${p.retail_selling_price}/${p.sub_unit}</span>
            </div>
          </div>
        `).join('') + (result.products.length > 6 ? `<div class="text-center text-[11px] text-secondary pt-1">+ ${result.products.length - 6} और सामान...</div>` : '');
      }

      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      }
    };
    reader.readAsText(file, 'UTF-8');
  },

  async confirmCsvImport() {
    if (!this.pendingCsvProducts || this.pendingCsvProducts.length === 0) {
      App.showToast('कृपया पहले एक मान्य CSV फाइल चुनें', 'warning');
      return;
    }

    try {
      const stats = await API.bulkImportProducts(this.pendingCsvProducts);
      this.closeCsvImportModal();
      await App.refreshProducts();
      await App.refreshCategories();
      App.showToast(`✓ ${stats.addedCount} नए जुड़े, ${stats.updatedCount} अपडेट हुए!`, 'success');
    } catch (err) {
      App.showToast('CSV लोड करने में त्रुटि: ' + err.message, 'error');
    }
  },

  exportAllToCSV() {
    if (!Store.products || Store.products.length === 0) {
      App.showToast('डाउनलोड करने के लिए कोई सामान नहीं है', 'warning');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const filename = `dukan-saman-list-${today}.csv`;
    const csvContent = CSVHelper.generateCSV(Store.products);
    CSVHelper.downloadCSV(csvContent, filename);
    App.showToast(`✓ ${Store.products.length} सामान की CSV फाइल डाउनलोड हो रही है!`);
  }
};
