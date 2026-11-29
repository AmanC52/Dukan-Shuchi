// Tab: Wholesale Pack vs Retail Profit Calculator (थोक पेटी vs फुटकर मुनाफा कैलकुलेटर)

const CalculatorModule = {
  recentCalcs: [],

  init() {
    this.loadRecent();
    this.setupListeners();
    this.calculate();
  },

  loadRecent() {
    try {
      const saved = localStorage.getItem('dukan_recent_calcs');
      if (saved) {
        this.recentCalcs = JSON.parse(saved);
      } else {
        this.recentCalcs = [
          { name: 'टाटा नमक 1kg पेटी', cost: 515, units: 24, retail: 25, profit: 85, margin: 14.2 },
          { name: 'मैगी 70g कार्टन', cost: 1152, units: 96, retail: 14, profit: 192, margin: 14.3 },
          { name: 'डव साबुन पेटी (Dove)', cost: 2090, units: 48, retail: 50, profit: 310, margin: 12.9 }
        ];
      }
      this.renderRecent();
    } catch (e) {
      console.warn('Error loading recent calcs:', e);
    }
  },

  saveRecent(item) {
    try {
      this.recentCalcs.unshift(item);
      if (this.recentCalcs.length > 8) this.recentCalcs.pop();
      localStorage.setItem('dukan_recent_calcs', JSON.stringify(this.recentCalcs));
      this.renderRecent();
    } catch (e) {
      console.warn('Error saving recent calcs:', e);
    }
  },

  renderRecent() {
    const container = document.getElementById('recentCalcsList');
    if (!container) return;

    if (!this.recentCalcs || this.recentCalcs.length === 0) {
      container.innerHTML = '<span class="text-secondary text-xs">कोई पिछला हिसाब नहीं</span>';
      return;
    }

    container.innerHTML = this.recentCalcs.map(c => `
      <div onclick="CalculatorModule.loadItem('${c.name.replace(/'/g, "\\'")}', ${c.cost}, ${c.units}, ${c.retail})" 
           class="flex-shrink-0 w-[210px] rounded-xl bg-surface-container-lowest p-3 shadow-sm flex flex-col gap-1 cursor-pointer hover:bg-surface-container active:scale-95 transition-all border border-outline-variant/40">
        <div class="flex items-start justify-between">
          <span class="font-label-sm text-label-sm font-bold text-on-surface truncate">${c.name}</span>
          <span class="px-1.5 py-0.5 rounded bg-surface-container text-secondary text-[10px] font-semibold">${c.units} नग</span>
        </div>
        <div class="flex items-baseline justify-between mt-1">
          <span class="font-label-sm text-label-sm text-secondary">लागत ₹${c.cost}</span>
          <span class="font-label-md text-label-md font-bold text-primary">+₹${c.profit} लाभ</span>
        </div>
        <div class="w-full h-1.5 rounded-full bg-surface-container overflow-hidden mt-0.5">
          <div class="h-full bg-primary-container rounded-full" style="width: ${Math.min(100, Math.max(10, c.margin * 3))}%;"></div>
        </div>
      </div>
    `).join('');
  },

  loadItem(name, cost, units, retail) {
    const nameEl = document.getElementById('calcItemName');
    const costEl = document.getElementById('crateCost');
    const unitsEl = document.getElementById('crateUnits');
    const retailEl = document.getElementById('retailRate');

    if (nameEl) nameEl.value = name || '';
    if (costEl) costEl.value = cost;
    if (unitsEl) unitsEl.value = units;
    if (retailEl) retailEl.value = retail;

    this.highlightPackingBtn(units);
    this.calculate();
  },

  setupListeners() {
    ['calcItemName', 'crateCost', 'crateUnits', 'retailRate'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => this.calculate());
      }
    });

    const addBtn = document.getElementById('addToMandiBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.addToMandi());
    }

    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.reset());
    }
  },

  setPacking(units) {
    const input = document.getElementById('crateUnits');
    if (input) {
      input.value = units;
      this.highlightPackingBtn(units);
      this.calculate();
    }
  },

  highlightPackingBtn(units) {
    document.querySelectorAll('.packing-btn').forEach(btn => {
      const btnUnits = parseInt(btn.getAttribute('data-units'), 10);
      if (btnUnits === units) {
        btn.classList.add('bg-primary', 'text-on-primary');
        btn.classList.remove('bg-surface-container-low', 'text-on-surface');
      } else {
        btn.classList.remove('bg-primary', 'text-on-primary');
        btn.classList.add('bg-surface-container-low', 'text-on-surface');
      }
    });
  },

  calculate() {
    const cost = parseFloat(document.getElementById('crateCost')?.value) || 0;
    const units = Math.max(1, parseFloat(document.getElementById('crateUnits')?.value) || 1);
    const retail = parseFloat(document.getElementById('retailRate')?.value) || 0;

    const unitBuy = cost / units;
    const totalRevenue = retail * units;
    const totalProfit = totalRevenue - cost;
    const unitProfit = retail - unitBuy;
    const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0';

    const profitEl = document.getElementById('totalProfitDisplay');
    const marginEl = document.getElementById('marginBadge');
    const unitBuyEl = document.getElementById('unitWholesaleDisplay');
    const unitProfitEl = document.getElementById('unitProfitDisplay');
    const revenueEl = document.getElementById('totalRevenueDisplay');

    if (profitEl) profitEl.innerText = `₹${Math.round(totalProfit).toLocaleString('en-IN')}`;
    if (marginEl) marginEl.innerText = `${margin}% मार्जिन`;
    if (unitBuyEl) unitBuyEl.innerText = `₹${unitBuy.toFixed(1)}`;
    if (unitProfitEl) unitProfitEl.innerText = `₹${unitProfit.toFixed(1)}`;
    if (revenueEl) revenueEl.innerText = `₹${Math.round(totalRevenue).toLocaleString('en-IN')}`;

    return { cost, units, retail, unitBuy, totalProfit, unitProfit, margin: parseFloat(margin) };
  },

  async addToMandi() {
    const calc = this.calculate();
    const nameInput = document.getElementById('calcItemName');
    const name = (nameInput?.value || '').trim() || 'नया सामान (थोक)';

    this.saveRecent({
      name,
      cost: calc.cost,
      units: calc.units,
      retail: calc.retail,
      profit: Math.round(calc.totalProfit),
      margin: calc.margin
    });

    // Check if product already exists in Store.products
    let prod = Store.products.find(p => p.name.toLowerCase() === name.toLowerCase());

    if (!prod) {
      try {
        prod = await API.createProduct({
          name: name,
          category: 'सामान्य',
          unit: 'पेटी',
          sub_quantity: calc.units,
          sub_unit: 'पाउच',
          purchase_price: calc.cost,
          retail_selling_price: calc.retail,
          selling_price: calc.retail * calc.units,
          notes: 'कैलकुलेटर से जोड़ा गया'
        });
        Store.products.push(prod);
      } catch (err) {
        App.showToast('सामान सेव करने में त्रुटि: ' + err.message, 'error');
        return;
      }
    } else {
      // Update price if modified
      prod.purchase_price = calc.cost;
      prod.retail_selling_price = calc.retail;
      prod.selling_price = calc.retail * calc.units;
      prod.sub_quantity = calc.units;
    }

    // Mark checked in planner checklist with qty 1
    Store.initPlannerItem(prod.id);
    Store.plannerState[prod.id].checked = true;
    Store.plannerState[prod.id].qty = Math.max(1, Store.plannerState[prod.id].qty || 1);

    PlannerModule.renderTable();
    PlannerModule.updateSummary();

    App.showToast(`"${name}" मंडी लिस्ट में जोड़ दिया गया! ✓`);
    App.switchTab('planner');
  },

  reset() {
    const nameEl = document.getElementById('calcItemName');
    const costEl = document.getElementById('crateCost');
    const unitsEl = document.getElementById('crateUnits');
    const retailEl = document.getElementById('retailRate');

    if (nameEl) nameEl.value = '';
    if (costEl) costEl.value = '1680';
    if (unitsEl) unitsEl.value = '12';
    if (retailEl) retailEl.value = '160';

    this.highlightPackingBtn(12);
    this.calculate();
    App.showToast('कैलकुलेटर रीसेट हो गया');
  }
};
