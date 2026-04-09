// ==UserScript==
// @name         Price Helper: LenReg
// @namespace    https://lenreg.ru
// @version      1.2.0
// @description  Автоматизация заполнения цен и расчёт итоговых сумм в спецификациях на портале ЛО
// @author       Price Helper
// @match        https://lenreg.ru/*
// @match        https://*.lenreg.ru/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ─── Конфигурация ────────────────────────────────────────────────────────────
  const CFG = {
    // Селекторы таблицы спецификации (уточнить по реальному HTML)
    tableSelectors: [
      'table.specification',
      'table[id*="spec"]',
      'table[class*="spec"]',
      'table[id*="position"]',
      '.specification-table table',
      'table.items-table',
      '#specification table',
      '.table-specification',
    ],
    // Селекторы для поля «Цена за единицу»
    priceInputSelectors: [
      'input[name*="price"]',
      'input[name*="Price"]',
      'input[id*="price"]',
      'input[name*="unit_price"]',
      'input[name*="unitPrice"]',
      'input[placeholder*="цена"]',
      'input[placeholder*="Цена"]',
      'td.price input',
      'td[class*="price"] input',
      'td[data-field="price"] input',
      'td[data-field="unit_price"] input',
    ],
    // Селекторы для поля «Количество»
    qtyInputSelectors: [
      'input[name*="qty"]',
      'input[name*="quantity"]',
      'input[name*="count"]',
      'input[name*="amount"]',
      'td.qty input',
      'td[class*="qty"] input',
      'td[class*="quantity"] input',
      'td[data-field="qty"] input',
      'td[data-field="quantity"] input',
      'td[data-field="count"] input',
    ],
    // Блок «Информация о позиции»
    infoBlockSelectors: [
      '.position-info',
      '.item-info',
      '[class*="position-info"]',
      '[class*="item-info"]',
      '#positionInfo',
      '.nmck-info',
      '[class*="nmck"]',
    ],
    debounceMs: 300,
  };

  // ─── Утилиты ─────────────────────────────────────────────────────────────────
  function parseNumber(str) {
    if (!str) return null;
    const cleaned = String(str).replace(/\s/g, '').replace(',', '.');
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }

  function formatNumber(num) {
    return num.toFixed(2).replace('.', ',');
  }

  function triggerInputEvent(el, value) {
    const nativeInputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
    if (nativeInputSetter) nativeInputSetter.set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function debounce(fn, ms) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), ms);
    };
  }

  // ─── Поиск таблицы ───────────────────────────────────────────────────────────
  function findTable() {
    for (const sel of CFG.tableSelectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    // Эвристика: ищем таблицу с колонкой «цена»
    const tables = document.querySelectorAll('table');
    for (const t of tables) {
      const headers = t.querySelectorAll('th');
      for (const th of headers) {
        if (/цена|price/i.test(th.textContent)) return t;
      }
    }
    return null;
  }

  // ─── Поиск строк таблицы ─────────────────────────────────────────────────────
  function getTableRows(table) {
    return Array.from(table.querySelectorAll('tbody tr, tr')).filter(tr => {
      return tr.querySelector('input, td');
    });
  }

  // ─── Получение input цены из строки ──────────────────────────────────────────
  function getPriceInput(row) {
    for (const sel of CFG.priceInputSelectors) {
      const el = row.querySelector(sel);
      if (el) return el;
    }
    // Эвристика: последний числовой input в строке (часто это цена)
    const inputs = Array.from(row.querySelectorAll('input[type="text"], input:not([type])'));
    return inputs.length ? inputs[inputs.length - 1] : null;
  }

  // ─── Получение input количества из строки ────────────────────────────────────
  function getQtyInput(row) {
    for (const sel of CFG.qtyInputSelectors) {
      const el = row.querySelector(sel);
      if (el) return el;
    }
    // Эвристика: первый числовой input в строке
    const inputs = Array.from(row.querySelectorAll('input[type="text"], input:not([type])'));
    return inputs.length > 1 ? inputs[0] : null;
  }

  // ─── Парсинг цены из блока «Информация о позиции» ────────────────────────────
  function parsePriceFromInfoBlock() {
    // Ищем сначала явный блок
    for (const sel of CFG.infoBlockSelectors) {
      const block = document.querySelector(sel);
      if (block) {
        const price = extractPriceFromText(block.innerText || block.textContent);
        if (price !== null) return price;
      }
    }
    // Глобальный поиск по всей странице
    const price = extractPriceFromText(document.body.innerText || document.body.textContent);
    return price;
  }

  function extractPriceFromText(text) {
    if (!text) return null;

    // Паттерн 1: «цена: 1 234,56 ₽» или «цена 1234.56 руб.»
    const patterns = [
      /(?:цена[^0-9]*)([\d\s]+[.,]\d{2})/i,
      /(?:цена[^0-9]*)([\d\s]+)/i,
      /([\d\s]+[.,]\d{2})\s*(?:₽|руб\.?)/i,
      /([\d\s]+)\s*(?:₽|руб\.?)/i,
      /НМЦК[^0-9]*([\d\s]+[.,]\d{2})/i,
      /НМЦК[^0-9]*([\d\s]+)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const num = parseNumber(match[1]);
        if (num !== null && num > 0) return num;
      }
    }
    return null;
  }

  // ─── Применение цены ко всем строкам ─────────────────────────────────────────
  function applyPriceToAllRows(price, table) {
    const rows = getTableRows(table);
    let count = 0;
    for (const row of rows) {
      const input = getPriceInput(row);
      if (input) {
        triggerInputEvent(input, formatNumber(price));
        count++;
      }
    }
    return count;
  }

  // ─── Реверс-расчёт ───────────────────────────────────────────────────────────
  function reverseCalculate(totalSum, table) {
    const rows = getTableRows(table);
    let totalQty = 0;
    const rowData = [];

    for (const row of rows) {
      const priceInput = getPriceInput(row);
      const qtyInput = getQtyInput(row);
      if (!priceInput) continue;

      const qty = qtyInput ? (parseNumber(qtyInput.value) || 1) : 1;
      totalQty += qty;
      rowData.push({ row, priceInput, qtyInput, qty });
    }

    if (totalQty === 0 || rowData.length === 0) {
      return { success: false, message: 'Не найдены строки с полями цены' };
    }

    const pricePerUnit = Math.round((totalSum / totalQty) * 100) / 100;
    let runningTotal = 0;
    let applied = 0;

    for (let i = 0; i < rowData.length; i++) {
      const { priceInput, qty } = rowData[i];
      let price;

      if (i === rowData.length - 1) {
        // Последняя строка — корректируем, чтобы сумма сошлась точно
        const remaining = totalSum - runningTotal;
        price = Math.round((remaining / qty) * 100) / 100;
      } else {
        price = pricePerUnit;
        runningTotal += price * qty;
      }

      triggerInputEvent(priceInput, formatNumber(price));
      applied++;
    }

    return {
      success: true,
      message: `Цена распределена по ${applied} строкам. Итого: ${formatNumber(totalSum)} ₽`,
    };
  }

  // ─── Стили виджета ────────────────────────────────────────────────────────────
  const WIDGET_CSS = `
    #ph-widget {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 99999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 13px;
      color: #1e293b;
    }
    #ph-widget * { box-sizing: border-box; }
    #ph-toggle {
      width: 44px;
      height: 44px;
      background: #0f6cbd;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(15,108,189,0.45);
      border: none;
      color: white;
      font-size: 20px;
      transition: background 0.2s, transform 0.15s;
      margin-left: auto;
    }
    #ph-toggle:hover { background: #0a559e; transform: scale(1.06); }
    #ph-panel {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
      padding: 16px;
      width: 280px;
      margin-bottom: 8px;
      display: none;
      border: 1px solid #e2e8f0;
    }
    #ph-panel.open { display: block; }
    #ph-title {
      font-weight: 700;
      font-size: 14px;
      color: #0f172a;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    #ph-status {
      font-size: 11px;
      padding: 6px 8px;
      border-radius: 6px;
      margin-bottom: 12px;
      line-height: 1.4;
      min-height: 28px;
    }
    #ph-status.ok { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
    #ph-status.error { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
    #ph-status.info { background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; }
    .ph-section {
      border-top: 1px solid #f1f5f9;
      padding-top: 10px;
      margin-top: 10px;
    }
    .ph-label {
      font-size: 11px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 6px;
    }
    .ph-btn {
      width: 100%;
      padding: 8px 10px;
      border-radius: 7px;
      border: none;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s, opacity 0.15s;
      margin-bottom: 4px;
    }
    .ph-btn:last-child { margin-bottom: 0; }
    .ph-btn-primary { background: #0f6cbd; color: #fff; }
    .ph-btn-primary:hover { background: #0a559e; }
    .ph-btn-secondary { background: #f1f5f9; color: #334155; }
    .ph-btn-secondary:hover { background: #e2e8f0; }
    .ph-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .ph-input {
      width: 100%;
      padding: 7px 9px;
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      font-size: 13px;
      outline: none;
      color: #1e293b;
      margin-bottom: 6px;
      transition: border-color 0.15s;
    }
    .ph-input:focus { border-color: #0f6cbd; }
    .ph-drag-handle {
      cursor: grab;
      opacity: 0.5;
      font-size: 12px;
      float: right;
      user-select: none;
    }
    .ph-drag-handle:active { cursor: grabbing; }
  `;

  // ─── Создание виджета ─────────────────────────────────────────────────────────
  function createWidget() {
    if (document.getElementById('ph-widget')) return;

    const style = document.createElement('style');
    style.textContent = WIDGET_CSS;
    document.head.appendChild(style);

    const widget = document.createElement('div');
    widget.id = 'ph-widget';
    widget.innerHTML = `
      <div id="ph-panel">
        <div id="ph-title">
          <span>⚙</span> Price Helper: LenReg
          <span class="ph-drag-handle" title="Перетащить">⠿</span>
        </div>
        <div id="ph-status" class="info">Ожидание...</div>

        <div class="ph-label">Заполнение по НМЦК</div>
        <button class="ph-btn ph-btn-primary" id="ph-btn-parse">
          Найти и вставить цену
        </button>

        <div class="ph-section">
          <div class="ph-label">Своя цена за единицу</div>
          <input class="ph-input" id="ph-manual-price" type="text" placeholder="Введите цену, напр. 1 500,00" />
          <button class="ph-btn ph-btn-secondary" id="ph-btn-manual">
            Проставить во все строки
          </button>
        </div>

        <div class="ph-section">
          <div class="ph-label">Реверс-расчёт от суммы</div>
          <input class="ph-input" id="ph-total-sum" type="text" placeholder="Итоговая сумма, напр. 50 000" />
          <button class="ph-btn ph-btn-primary" id="ph-btn-reverse">
            Распределить по строкам
          </button>
        </div>

        <div class="ph-section">
          <button class="ph-btn ph-btn-secondary" id="ph-btn-clear">
            Очистить все цены
          </button>
        </div>
      </div>
      <button id="ph-toggle" title="Price Helper">₽</button>
    `;
    document.body.appendChild(widget);

    initWidgetEvents(widget);
    makeDraggable(widget);
  }

  // ─── События виджета ──────────────────────────────────────────────────────────
  function initWidgetEvents(widget) {
    const toggle = widget.querySelector('#ph-toggle');
    const panel = widget.querySelector('#ph-panel');
    const status = widget.querySelector('#ph-status');

    function setStatus(msg, type = 'info') {
      status.textContent = msg;
      status.className = `ph-status ${type}`;
    }

    function getTable() {
      const t = findTable();
      if (!t) setStatus('Таблица спецификации не найдена на странице', 'error');
      return t;
    }

    toggle.addEventListener('click', () => {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) {
        const t = findTable();
        if (t) {
          const rows = getTableRows(t).filter(r => getPriceInput(r));
          setStatus(`Таблица найдена, строк с ценой: ${rows.length}`, 'ok');
        } else {
          setStatus('Таблица спецификации не найдена', 'error');
        }
      }
    });

    // Поиск цены из НМЦК
    widget.querySelector('#ph-btn-parse').addEventListener('click', () => {
      const table = getTable();
      if (!table) return;

      const price = parsePriceFromInfoBlock();
      if (price === null) {
        setStatus('Цена не найдена на странице. Проверьте блок «Информация о позиции»', 'error');
        return;
      }

      const count = applyPriceToAllRows(price, table);
      setStatus(`Цена ${formatNumber(price)} ₽ вставлена в ${count} строк`, 'ok');
    });

    // Ручной ввод цены
    widget.querySelector('#ph-btn-manual').addEventListener('click', () => {
      const table = getTable();
      if (!table) return;

      const raw = widget.querySelector('#ph-manual-price').value;
      const price = parseNumber(raw);
      if (price === null || price <= 0) {
        setStatus('Введите корректное число в поле цены', 'error');
        return;
      }

      const count = applyPriceToAllRows(price, table);
      setStatus(`Цена ${formatNumber(price)} ₽ вставлена в ${count} строк`, 'ok');
    });

    // Реверс-расчёт
    widget.querySelector('#ph-btn-reverse').addEventListener('click', () => {
      const table = getTable();
      if (!table) return;

      const raw = widget.querySelector('#ph-total-sum').value;
      const total = parseNumber(raw);
      if (total === null || total <= 0) {
        setStatus('Введите корректную итоговую сумму', 'error');
        return;
      }

      const result = reverseCalculate(total, table);
      setStatus(result.message, result.success ? 'ok' : 'error');
    });

    // Очистка цен
    widget.querySelector('#ph-btn-clear').addEventListener('click', () => {
      const table = getTable();
      if (!table) return;

      const rows = getTableRows(table);
      let count = 0;
      for (const row of rows) {
        const input = getPriceInput(row);
        if (input) {
          triggerInputEvent(input, '');
          count++;
        }
      }
      setStatus(`Очищено ${count} строк`, 'info');
    });

    // Автоудаление пробелов при вводе
    ['#ph-manual-price', '#ph-total-sum'].forEach(id => {
      widget.querySelector(id).addEventListener('input', function () {
        const pos = this.selectionStart;
        this.value = this.value.replace(/[^\d,.\s]/g, '');
        try { this.setSelectionRange(pos, pos); } catch (_) {}
      });
    });
  }

  // ─── Перетаскивание виджета ───────────────────────────────────────────────────
  function makeDraggable(widget) {
    const handle = widget.querySelector('.ph-drag-handle');
    let startX, startY, startRight, startBottom;

    handle.addEventListener('mousedown', e => {
      e.preventDefault();
      const rect = widget.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      startRight = window.innerWidth - rect.right;
      startBottom = window.innerHeight - rect.bottom;

      function onMove(e) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        widget.style.right = Math.max(0, startRight - dx) + 'px';
        widget.style.bottom = Math.max(0, startBottom - dy) + 'px';
        widget.style.left = 'auto';
        widget.style.top = 'auto';
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
  }

  // ─── MutationObserver для динамических таблиц ─────────────────────────────────
  const debouncedCheck = debounce(() => {
    const table = findTable();
    const statusEl = document.querySelector('#ph-status');
    if (table && statusEl && statusEl.classList.contains('error')) {
      const rows = getTableRows(table).filter(r => getPriceInput(r));
      statusEl.textContent = `Таблица найдена, строк с ценой: ${rows.length}`;
      statusEl.className = 'ph-status ok';
    }
  }, CFG.debounceMs);

  const observer = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.addedNodes.length > 0) {
        debouncedCheck();
        break;
      }
    }
  });

  // ─── Инициализация ─────────────────────────────────────────────────────────────
  function init() {
    createWidget();
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
