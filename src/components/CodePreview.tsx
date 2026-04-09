import { useState } from 'react';

const SNIPPET = `// ==UserScript==
// @name         Price Helper: LenReg
// @version      1.2.0
// @match        https://lenreg.ru/*
// @run-at       document-idle
// ==/UserScript==

// Парсинг цены из блока «Информация о позиции»
function parsePriceFromInfoBlock() { ... }

// Реверс-расчёт от итоговой суммы
function reverseCalculate(totalSum, table) { ... }

// MutationObserver для динамических таблиц
const observer = new MutationObserver(mutations => { ... });`;

export default function CodePreview() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const resp = await fetch('/price-helper-lenreg.user.js');
      const text = await resp.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between bg-slate-800 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80" />
            <div className="w-3 h-3 rounded-full bg-green-500 opacity-80" />
          </div>
          <span className="text-slate-400 text-xs font-mono ml-2">price-helper-lenreg.user.js</span>
        </div>
        <button
          onClick={handleCopy}
          className="text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-slate-700"
        >
          {copied ? 'Скопировано!' : 'Копировать'}
        </button>
      </div>
      <pre className="bg-slate-900 text-slate-300 text-xs p-4 overflow-x-auto leading-relaxed font-mono">
        {SNIPPET}
      </pre>
    </div>
  );
}
