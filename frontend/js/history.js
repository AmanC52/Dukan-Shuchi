// Tab 3: Purchase Trip History by Date

const HistoryModule = {
  async load() {
    try {
      Store.trips = await API.getTrips();
      this.render();
    } catch (err) {
      console.error('Failed to load trips:', err);
    }
  },

  filter() {
    this.render();
  },

  render() {
    const container = document.getElementById('historyListContainer');
    const emptyState = document.getElementById('historyEmptyState');
    const search = (document.getElementById('historySearch')?.value || '').toLowerCase().trim();

    if (!container) return;

    const filtered = Store.trips.filter(t => {
      return !search ||
        t.trip_date.includes(search) ||
        (t.title && t.title.toLowerCase().includes(search));
    });

    if (filtered.length === 0) {
      container.innerHTML = '';
      emptyState?.classList.remove('hidden');
      return;
    }
    emptyState?.classList.add('hidden');

    let html = '';
    filtered.forEach((t, index) => {
      const d = new Date(t.trip_date);
      const dateFormatted = d.toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      const isLatest = index === 0;

      html += `
        <article class="relative flex flex-col rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 overflow-hidden transition-all hover:shadow-md">
          ${isLatest ? '<div class="h-1.5 w-full bg-primary"></div>' : ''}
          <div class="p-4 flex flex-col gap-3">
            <!-- Header row -->
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-col min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="font-headline-sm text-headline-sm text-on-surface font-extrabold truncate">मंडी ट्रिप #${t.id}</span>
                  ${isLatest ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-[11px] font-bold">नवीनतम</span>' : ''}
                </div>
                <div class="flex items-center gap-1 text-secondary text-xs mt-0.5">
                  <span class="material-symbols-outlined text-[15px]">event</span>
                  <span class="font-medium text-on-surface-variant">${t.trip_date} (${dateFormatted})</span>
                </div>
              </div>
              <div class="text-right flex flex-col items-end flex-shrink-0">
                <span class="font-headline-sm text-headline-sm text-on-surface font-black tracking-tight">₹${t.total_purchase_cost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                <span class="font-label-sm text-[11px] text-secondary">कुल खरीद बिल</span>
              </div>
            </div>

            <!-- Mandi Location & Bag count badges -->
            <div class="flex flex-wrap items-center gap-1.5 py-0.5">
              <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container text-on-surface font-label-sm text-xs">
                <span class="material-symbols-outlined text-[16px] text-primary">storefront</span>
                <span class="font-semibold truncate">${t.title || 'सदर मंडी'}</span>
              </div>
              <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary-container text-on-secondary-container font-label-sm text-xs">
                <span class="material-symbols-outlined text-[16px]">inventory_2</span>
                <span class="font-bold">${t.total_items} आइटम्स</span>
              </div>
              <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-high text-on-surface-variant font-label-sm text-xs">
                <span class="material-symbols-outlined text-[14px]">payments</span>
                <span>कैश + UPI</span>
              </div>
            </div>

            <!-- Profit Highlights Strip -->
            <div class="flex items-center justify-between p-2.5 rounded-xl bg-primary-fixed/20 border border-primary/20">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0">
                  <span class="material-symbols-outlined text-[16px]">verified</span>
                </span>
                <div class="flex flex-col">
                  <span class="font-label-sm text-[11px] text-on-surface-variant">अपेक्षित शुद्ध बचत / मुनाफा</span>
                  <span class="font-headline-sm text-sm text-primary font-extrabold">+₹${t.total_profit.toLocaleString('en-IN', { minimumFractionDigits: 2 })} <span class="text-xs text-primary/80 font-semibold">(${t.margin_percent}% मार्जिन)</span></span>
                </div>
              </div>
              <span class="material-symbols-outlined text-primary text-[22px]">trending_up</span>
            </div>

            <!-- Action Buttons -->
            <div class="flex items-center gap-2 pt-1">
              <button class="flex-1 h-11 flex items-center justify-center gap-1.5 rounded-xl bg-primary text-on-primary font-label-lg text-xs font-bold active:translate-y-0.5 transition-all shadow-xs" onclick="HistoryModule.openDetailModal(${t.id})">
                <span class="material-symbols-outlined text-[18px]">receipt_long</span>
                <span>पूरी बिल पर्ची देखें</span>
              </button>
              <button class="w-11 h-11 flex items-center justify-center rounded-xl bg-surface-container text-primary hover:bg-surface-container-high active:scale-95 transition-transform flex-shrink-0" onclick="HistoryModule.shareTripWhatsApp(${t.id})" title="WhatsApp शेयर">
                <span class="material-symbols-outlined text-[20px]">share</span>
              </button>
              <button class="w-11 h-11 flex items-center justify-center rounded-xl bg-surface-container text-secondary hover:text-on-surface active:scale-95 transition-transform flex-shrink-0" onclick="HistoryModule.printTripReceipt(${t.id})" title="प्रिंट करें">
                <span class="material-symbols-outlined text-[20px]">print</span>
              </button>
            </div>
          </div>
        </article>
      `;
    });

    container.innerHTML = html;
  },

  async openDetailModal(tripId) {
    try {
      Store.activeTrip = await API.getTripDetail(tripId);

      document.getElementById('histDetailTitle').innerText = `${Store.activeTrip.title} (${Store.activeTrip.trip_date})`;
      document.getElementById('histDetailSubtitle').innerText = `कुल ${Store.activeTrip.total_items} प्रकार का सामान लाया गया`;

      document.getElementById('histDetailMetrics').innerHTML = `
        <div class="p-3 rounded-xl bg-surface-container-low flex flex-col justify-between border border-outline-variant/30">
          <span class="text-[11px] text-secondary font-semibold">कुल थोक खर्च</span>
          <strong class="text-base text-on-surface font-extrabold mt-0.5">₹${Store.activeTrip.total_purchase_cost.toLocaleString('en-IN')}</strong>
        </div>
        <div class="p-3 rounded-xl bg-surface-container-low flex flex-col justify-between border border-outline-variant/30">
          <span class="text-[11px] text-secondary font-semibold">संभावित बिक्री राशि</span>
          <strong class="text-base text-on-surface font-extrabold mt-0.5">₹${Store.activeTrip.total_selling_value.toLocaleString('en-IN')}</strong>
        </div>
        <div class="p-3 rounded-xl bg-primary-fixed/25 flex flex-col justify-between border border-primary/20">
          <span class="text-[11px] text-primary font-bold">शुद्ध लाभ (${Store.activeTrip.margin_percent}%)</span>
          <strong class="text-base text-primary font-black mt-0.5">+₹${Store.activeTrip.total_profit.toLocaleString('en-IN')}</strong>
        </div>
      `;

      let rowsHtml = '';
      Store.activeTrip.items.forEach(it => {
        rowsHtml += `
          <tr class="border-b border-outline-variant/30">
            <td class="py-2 px-2 text-left font-bold text-on-surface text-xs">${it.product_name}</td>
            <td class="py-2 px-2 text-center font-bold text-on-surface text-xs">${it.quantity} ${it.unit || ''}</td>
            <td class="py-2 px-2 text-right text-secondary text-xs">₹${it.purchase_price.toFixed(2)}</td>
            <td class="py-2 px-2 text-right font-extrabold text-on-surface text-xs">₹${it.subtotal_purchase.toFixed(2)}</td>
            <td class="py-2 px-2 text-right text-secondary text-xs">₹${it.selling_price.toFixed(2)}</td>
            <td class="py-2 px-2 text-right font-extrabold text-primary text-xs">+₹${it.profit.toFixed(2)}</td>
          </tr>
        `;
      });
      document.getElementById('histDetailTableBody').innerHTML = rowsHtml;

      document.getElementById('historyDetailModal').classList.remove('hidden');
    } catch (err) {
      App.showToast('विवरण लोड नहीं हो सका: ' + err.message, 'error');
    }
  },

  closeDetailModal() {
    document.getElementById('historyDetailModal').classList.add('hidden');
  },

  reorderTrip() {
    if (!Store.activeTrip) return;
    Store.activeTrip.items.forEach(it => {
      Store.initPlannerItem(it.product_id);
      Store.plannerState[it.product_id].checked = true;
      Store.plannerState[it.product_id].qty = it.quantity;
    });

    document.getElementById('tripTitle').value = `${Store.activeTrip.title} (दोबारा)`;
    this.closeDetailModal();
    App.switchTab('planner');
    PlannerModule.renderTable();
    PlannerModule.updateSummary();
    App.showToast('सामान मंडी चेकलिस्ट में लोड हो गया! ✓');
  },

  async deleteTrip() {
    if (!Store.activeTrip) return;
    if (!confirm(`क्या आप वाकई इस ट्रिप (#${Store.activeTrip.id}) का रिकॉर्ड हटाना चाहते हैं?`)) return;

    try {
      await API.deleteTrip(Store.activeTrip.id);
      this.closeDetailModal();
      await this.load();
      App.showToast('ट्रिप रिकॉर्ड हटा दिया गया');
    } catch (err) {
      App.showToast('हटाने में त्रुटि: ' + err.message, 'error');
    }
  },

  async shareTripWhatsApp(tripId) {
    try {
      const trip = Store.trips.find(t => t.id === tripId) || await API.getTripDetail(tripId);
      const detail = await API.getTripDetail(tripId);
      const billData = {
        trip_date: detail.trip_date,
        title: detail.title,
        items: detail.items.map(it => ({
          name: it.product_name,
          unit: it.unit,
          quantity: it.quantity,
          purchase_price: it.purchase_price,
          selling_price: it.selling_price,
          subtotal_purchase: it.subtotal_purchase,
          subtotal_selling: it.subtotal_selling,
          profit: it.profit
        })),
        total_items: detail.total_items,
        total_purchase: detail.total_purchase_cost,
        total_selling: detail.total_selling_value,
        total_profit: detail.total_profit,
        margin_percent: detail.margin_percent
      };
      PrintHelper.shareWhatsApp(billData);
    } catch (err) {
      App.showToast('WhatsApp शेयर करने में समस्या: ' + err.message, 'error');
    }
  },

  async printTripReceipt(tripId) {
    try {
      const detail = await API.getTripDetail(tripId);
      const billData = {
        trip_date: detail.trip_date,
        title: detail.title,
        items: detail.items.map(it => ({
          name: it.product_name,
          unit: it.unit,
          quantity: it.quantity,
          purchase_price: it.purchase_price,
          selling_price: it.selling_price,
          subtotal_purchase: it.subtotal_purchase,
          subtotal_selling: it.subtotal_selling,
          profit: it.profit
        })),
        total_items: detail.total_items,
        total_purchase: detail.total_purchase_cost,
        total_selling: detail.total_selling_value,
        total_profit: detail.total_profit,
        margin_percent: detail.margin_percent
      };
      const html = PrintHelper.generateReceiptHtml(billData);
      PrintHelper.printHtml(html);
    } catch (err) {
      App.showToast('प्रिंट करने में समस्या: ' + err.message, 'error');
    }
  }
};
