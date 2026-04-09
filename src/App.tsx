import Header from './components/Header';
import FeatureCard from './components/FeatureCard';
import InstallSteps from './components/InstallSteps';
import CodePreview from './components/CodePreview';

const features = [
  {
    icon: '🔍',
    title: 'Парсинг цены по НМЦК',
    description:
      'Автоматически ищет числовое значение с символами ₽, руб. или словом «цена» в блоке «Информация о позиции» и подставляет его во все строки.',
    tag: 'Авто',
  },
  {
    icon: '✏️',
    title: 'Ручная цена за единицу',
    description:
      'Введите любую цену вручную — скрипт мгновенно проставит её во все доступные строки таблицы спецификации.',
  },
  {
    icon: '🔄',
    title: 'Реверс-расчёт от суммы',
    description:
      'Введите желаемую итоговую сумму контракта. Скрипт учтёт количество в каждой строке и распределит цену так, чтобы итог совпал точно (до 2 знаков).',
    tag: 'Smart',
  },
  {
    icon: '👁',
    title: 'Динамический контент',
    description:
      'Таблица подгружается через AJAX? MutationObserver следит за изменениями DOM и поддерживает работоспособность без перезагрузки страницы.',
  },
  {
    icon: '📌',
    title: 'Плавающий виджет',
    description:
      'Компактная панель управления в углу экрана. Можно перетащить в удобное место. Не мешает работе с основным интерфейсом портала.',
  },
  {
    icon: '🧹',
    title: 'Автоочистка пробелов',
    description:
      'При вводе суммы или цены лишние пробелы и недопустимые символы удаляются автоматически. Числовые поля всегда в нужном формате.',
  },
];

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <section className="max-w-5xl mx-auto px-6 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse inline-block" />
          Tampermonkey · Chromium · Yandex Browser
        </div>
        <h1 className="text-4xl font-bold text-slate-900 leading-tight mb-4">
          Автоматизация цен<br />
          <span className="text-blue-600">в спецификациях ЛО</span>
        </h1>
        <p className="text-slate-500 text-base max-w-2xl mx-auto leading-relaxed mb-8">
          Браузерный скрипт для портала{' '}
          <strong className="text-slate-700">lenreg.ru</strong>. Парсит НМЦК, распределяет цену по
          строкам и считает итог — всё в один клик.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <a
            href="/price-helper-lenreg.user.js"
            download
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Скачать скрипт
          </a>
          <a
            href="#install"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-sm hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            Инструкция
          </a>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl p-8 border border-slate-200 flex items-center justify-center min-h-64 overflow-hidden">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent, transparent 24px, #94a3b8 24px, #94a3b8 25px), repeating-linear-gradient(90deg, transparent, transparent 24px, #94a3b8 24px, #94a3b8 25px)',
            }}
          />
          <div className="relative z-10 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 w-72">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">₽</span>
              </div>
              <span className="font-semibold text-slate-800 text-xs">Price Helper: LenReg</span>
            </div>
            <div className="text-xs bg-green-50 border border-green-200 text-green-700 rounded-lg px-3 py-2 mb-3">
              Таблица найдена, строк с ценой: 8
            </div>
            <div className="space-y-2">
              <div className="h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-medium">Найти и вставить цену</span>
              </div>
              <div className="h-6 bg-slate-100 rounded-lg" />
              <div className="h-7 bg-slate-100 rounded-lg" />
              <div className="h-px bg-slate-200 my-1" />
              <div className="h-6 bg-slate-100 rounded-lg" />
              <div className="h-7 bg-blue-600 rounded-lg" />
            </div>
          </div>
          <div className="absolute bottom-4 right-4 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-sm">₽</span>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Возможности</h2>
        <p className="text-slate-500 text-sm mb-8">Всё необходимое для работы со спецификациями</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </section>

      <section id="install" className="max-w-5xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Установка</h2>
            <p className="text-slate-500 text-sm mb-8">Четыре простых шага</p>
            <InstallSteps />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Исходный код</h2>
            <p className="text-slate-500 text-sm mb-8">Открытый скрипт, никакой телеметрии</p>
            <CodePreview />
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Как работает реверс-расчёт</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Считываем количество',
                desc: 'Скрипт читает поле «Кол-во» в каждой строке таблицы и суммирует все единицы.',
              },
              {
                step: '02',
                title: 'Делим сумму',
                desc: 'Введённая сумма делится на общее количество единиц. Цена округляется до 2 знаков.',
              },
              {
                step: '03',
                title: 'Корректируем последнюю строку',
                desc: 'Копейки от округления добавляются в последнюю строку, чтобы итог совпал точно.',
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <span className="text-3xl font-black text-slate-200 leading-none flex-shrink-0 w-10">
                  {item.step}
                </span>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm mb-1">{item.title}</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <div className="flex gap-3">
            <span className="text-amber-600 text-lg flex-shrink-0">⚠</span>
            <div>
              <h4 className="font-semibold text-amber-800 text-sm mb-1">Настройка селекторов</h4>
              <p className="text-amber-700 text-xs leading-relaxed">
                Если на конкретной странице lenreg.ru скрипт не находит таблицу или поля, откройте файл скрипта
                в Tampermonkey и уточните CSS-селекторы в блоке{' '}
                <code className="font-mono bg-amber-100 px-1 rounded">CFG</code> согласно реальной
                HTML-структуре страницы. Скрипт содержит широкий набор эвристик, но портал может
                использовать нестандартные имена классов. Если прислать HTML страницы — уточню
                селекторы точно.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">₽</span>
            </div>
            <span className="text-slate-600 text-xs font-medium">Price Helper: LenReg</span>
          </div>
          <span className="text-slate-400 text-xs">Открытый скрипт · Без телеметрии</span>
        </div>
      </footer>
    </div>
  );
}
