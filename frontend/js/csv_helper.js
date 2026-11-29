// Universal CSV Import & Export Helper for Dukaan Sahayak
// 100% Offline-Ready, UTF-8 BOM Excel-Compatible, Supports Hindi & English Headers

const CSVHelper = {
  HEADERS: [
    'name',
    'category',
    'unit',
    'sub_quantity',
    'sub_unit',
    'purchase_price',
    'retail_selling_price',
    'notes'
  ],

  HEADER_ALIASES: {
    'name': 'name',
    'product_name': 'name',
    'item': 'name',
    'item_name': 'name',
    'सामान': 'name',
    'सामान का नाम': 'name',
    'नाम': 'name',

    'category': 'category',
    'cat': 'category',
    'श्रेणी': 'category',

    'unit': 'unit',
    'pack': 'unit',
    'packing': 'unit',
    'पैकिंग': 'unit',
    'थोक पैकिंग': 'unit',

    'sub_quantity': 'sub_quantity',
    'sub_qty': 'sub_quantity',
    'qty': 'sub_quantity',
    'quantity': 'sub_quantity',
    'मात्रा': 'sub_quantity',
    'नग': 'sub_quantity',
    'नग संख्या': 'sub_quantity',

    'sub_unit': 'sub_unit',
    'retail_unit': 'sub_unit',
    'इकाई': 'sub_unit',

    'purchase_price': 'purchase_price',
    'wholesale_price': 'purchase_price',
    'buy_price': 'purchase_price',
    'cost': 'purchase_price',
    'थोक भाव': 'purchase_price',
    'खरीद भाव': 'purchase_price',
    'थोक खरीद': 'purchase_price',

    'retail_selling_price': 'retail_selling_price',
    'retail_price': 'retail_selling_price',
    'selling_price': 'retail_selling_price',
    'mrp': 'retail_selling_price',
    'फुटकर भाव': 'retail_selling_price',
    'फुटकर रेट': 'retail_selling_price',
    'बिक्री भाव': 'retail_selling_price',

    'notes': 'notes',
    'note': 'notes',
    'नोट': 'notes',
    'विवरण': 'notes'
  },

  // RFC-4180 compliant CSV parser supporting quotes, commas in values, and BOM
  parseRawRows(csvText) {
    if (!csvText) return [];
    // Strip UTF-8 BOM if present
    const text = csvText.replace(/^\uFEFF/, '').trim();
    if (!text) return [];

    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++; // skip escaped quote
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          currentRow.push(currentField.trim());
          currentField = '';
        } else if (ch === '\r' && next === '\n') {
          currentRow.push(currentField.trim());
          rows.push(currentRow);
          currentRow = [];
          currentField = '';
          i++; // skip \n
        } else if (ch === '\n' || ch === '\r') {
          currentRow.push(currentField.trim());
          rows.push(currentRow);
          currentRow = [];
          currentField = '';
        } else {
          currentField += ch;
        }
      }
    }

    // Push final field/row
    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
    }

    return rows.filter(r => r.some(cell => cell !== ''));
  },

  // Parse CSV text into validated product objects
  parseProductsFromCSV(csvText) {
    const rows = this.parseRawRows(csvText);
    if (rows.length < 2) {
      return { products: [], errors: ['CSV फाइल में हेडर और कम से कम 1 सामान की लाइन होनी चाहिए।'] };
    }

    const rawHeaders = rows[0];
    const colMap = {};
    rawHeaders.forEach((h, idx) => {
      const key = h.toLowerCase().trim();
      if (this.HEADER_ALIASES[key]) {
        colMap[this.HEADER_ALIASES[key]] = idx;
      }
    });

    if (colMap.name === undefined) {
      return {
        products: [],
        errors: ['CSV में "name" (या "सामान का नाम") कॉलम नहीं मिला। कृपया Sample CSV टेम्प्लेट देखें।']
      };
    }

    const products = [];
    const errors = [];

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const name = (row[colMap.name] || '').trim();
      if (!name) {
        errors.push(`लाइन ${r + 1}: सामान का नाम खाली है, छोड़ दिया गया।`);
        continue;
      }

      const category = colMap.category !== undefined ? (row[colMap.category] || 'सामान्य').trim() : 'सामान्य';
      const unit = colMap.unit !== undefined ? (row[colMap.unit] || 'पेटी').trim() : 'पेटी';
      const subQtyRaw = colMap.sub_quantity !== undefined ? parseFloat(row[colMap.sub_quantity]) : 1;
      const subQuantity = (!isNaN(subQtyRaw) && subQtyRaw > 0) ? subQtyRaw : 1;
      const subUnit = colMap.sub_unit !== undefined ? (row[colMap.sub_unit] || 'पीस').trim() : 'पीस';

      const pPriceRaw = colMap.purchase_price !== undefined
        ? parseFloat(String(row[colMap.purchase_price]).replace(/[₹,\s]/g, ''))
        : 0;
      const purchasePrice = !isNaN(pPriceRaw) && pPriceRaw >= 0 ? pPriceRaw : 0;

      const rPriceRaw = colMap.retail_selling_price !== undefined
        ? parseFloat(String(row[colMap.retail_selling_price]).replace(/[₹,\s]/g, ''))
        : 0;
      const retailPrice = !isNaN(rPriceRaw) && rPriceRaw >= 0 ? rPriceRaw : 0;

      const notes = colMap.notes !== undefined ? (row[colMap.notes] || '').trim() : '';

      products.push({
        name,
        category: category || 'सामान्य',
        unit: unit || 'पेटी',
        sub_quantity: subQuantity,
        sub_unit: subUnit || 'पीस',
        purchase_price: purchasePrice,
        retail_selling_price: retailPrice,
        selling_price: Math.round(retailPrice * subQuantity * 100) / 100,
        notes
      });
    }

    return { products, errors };
  },

  // Escape a single CSV cell safely
  escapeCell(val) {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  },

  // Convert array of products to UTF-8 BOM CSV string
  generateCSV(products) {
    const lines = [this.HEADERS.join(',')];

    (products || []).forEach(p => {
      const subQty = parseFloat(p.sub_quantity) || 1;
      const retailPrice = p.retail_selling_price != null
        ? Number(p.retail_selling_price)
        : (subQty > 0 ? (Number(p.selling_price) || 0) / subQty : 0);

      const row = [
        this.escapeCell(p.name || ''),
        this.escapeCell(p.category || 'सामान्य'),
        this.escapeCell(p.unit || 'पेटी'),
        this.escapeCell(subQty),
        this.escapeCell(p.sub_unit || 'पीस'),
        this.escapeCell(Number(p.purchase_price) || 0),
        this.escapeCell(Math.round(retailPrice * 100) / 100),
        this.escapeCell(p.notes || '')
      ];
      lines.push(row.join(','));
    });

    // Add UTF-8 BOM so Microsoft Excel renders Hindi text accurately
    return '\uFEFF' + lines.join('\r\n');
  },

  // Trigger download cleanly across Windows Desktop & Android WebView
  async downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

    // 1. Standard browser / Desktop WebView2 download
    try {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 500);
    } catch (e) {
      console.warn('Anchor download fallback needed:', e);
    }

    // 2. Android / Mobile Web Share API fallback if available & on mobile device
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    if (isMobile && navigator.share && typeof File !== 'undefined') {
      try {
        const file = new File([blob], filename, { type: 'text/csv' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'दुकान सहायक - सामान सूची CSV',
            text: 'दुकान के सामान की CSV लिस्ट',
            files: [file]
          });
        }
      } catch (err) {
        // User cancelled share sheet or not supported; anchor download already attempted
        console.log('Mobile CSV share skipped/cancelled:', err.message);
      }
    }
  },

  downloadSampleTemplate() {
    const sampleItems = [
      {
        name: 'फॉर्च्यून रिफाइंड तेल 1L',
        category: 'तेल व घी',
        unit: 'पेटी',
        sub_quantity: 12,
        sub_unit: 'पाउच',
        purchase_price: 1680,
        retail_selling_price: 160,
        notes: '1L पाउच पेटी'
      },
      {
        name: 'आशीर्वाद आटा 10kg',
        category: 'आटा व दाल',
        unit: 'बोरी',
        sub_quantity: 5,
        sub_unit: 'बैग',
        purchase_price: 2100,
        retail_selling_price: 490,
        notes: 'शुद्ध चक्की आटा'
      },
      {
        name: 'पार्ले-जी बिस्किट ₹5',
        category: 'बिस्किट व स्नैक्स',
        unit: 'कार्टन',
        sub_quantity: 120,
        sub_unit: 'पैकेट',
        purchase_price: 510,
        retail_selling_price: 5,
        notes: 'छोटा पैक कार्टन'
      }
    ];

    const csv = this.generateCSV(sampleItems);
    this.downloadCSV(csv, 'dukan-sample-template.csv');
    if (typeof App !== 'undefined') {
      App.showToast('Sample CSV टेम्प्लेट डाउनलोड हो गया! ✓');
    }
  }
};

if (typeof window !== 'undefined') {
  window.CSVHelper = CSVHelper;
}
