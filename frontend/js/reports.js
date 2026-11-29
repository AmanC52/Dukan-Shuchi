// Tab 5: Reports & Analytics Logic

const ReportsModule = {
  async load() {
    try {
      const data = await API.getAnalytics();

      const purchaseEl = document.getElementById('analyticsPurchase');
      const sellingEl = document.getElementById('analyticsSelling');
      const profitEl = document.getElementById('analyticsProfit');
      const marginEl = document.getElementById('analyticsMargin');
      const tripsEl = document.getElementById('analyticsTripsCount');
      const prodsEl = document.getElementById('analyticsProducts');

      if (purchaseEl) purchaseEl.innerText = `₹${data.all_time_purchase.toLocaleString('en-IN')}`;
      if (sellingEl) sellingEl.innerText = `₹${data.all_time_selling.toLocaleString('en-IN')}`;
      if (profitEl) profitEl.innerText = `+₹${data.all_time_profit.toLocaleString('en-IN')}`;
      if (marginEl) marginEl.innerText = `${data.overall_margin}%`;
      if (tripsEl) tripsEl.innerText = data.total_trips;
      if (prodsEl) prodsEl.innerText = data.total_products;

      const topContainer = document.getElementById('analyticsTopItems');
      if (topContainer) {
        if (data.top_items.length === 0) {
          topContainer.innerHTML = `<p class="text-xs text-secondary py-3 text-center">जब आप खरीदारी सुरक्षित करेंगे, तो सबसे ज्यादा खरीदा गया सामान यहाँ दिखेगा।</p>`;
        } else {
          let html = '';
          data.top_items.forEach((it, i) => {
            html += `
              <div class="flex items-center justify-between p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs">
                <div class="flex items-center gap-3">
                  <span class="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-bold flex items-center justify-center flex-shrink-0">
                    ${i + 1}
                  </span>
                  <div>
                    <div class="text-sm font-bold text-on-surface">${it.product_name}</div>
                    <div class="text-[11px] text-secondary">कुल मात्रा: ${it.total_qty} ${it.unit || ''}</div>
                  </div>
                </div>
                <strong class="text-sm font-extrabold text-primary">₹${it.total_spent.toLocaleString('en-IN')}</strong>
              </div>
            `;
          });
          topContainer.innerHTML = html;
        }
      }
    } catch (err) {
      console.error('Analytics load error:', err);
    }
  }
};
