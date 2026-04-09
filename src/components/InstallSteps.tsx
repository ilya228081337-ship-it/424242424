interface Step {
  num: number;
  title: string;
  body: React.ReactNode;
}

const steps: Step[] = [
  {
    num: 1,
    title: 'Установите Tampermonkey',
    body: (
      <p className="text-slate-500 text-xs leading-relaxed">
        Откройте магазин расширений вашего браузера (Chrome Web Store, Яндекс Браузер) и установите{' '}
        <strong className="text-slate-700">Tampermonkey</strong>.
      </p>
    ),
  },
  {
    num: 2,
    title: 'Скачайте скрипт',
    body: (
      <p className="text-slate-500 text-xs leading-relaxed">
        Нажмите кнопку <strong className="text-slate-700">«Скачать скрипт»</strong> выше. Tampermonkey
        автоматически распознает файл <code className="font-mono bg-slate-100 px-1 rounded">.user.js</code> и
        откроет диалог установки.
      </p>
    ),
  },
  {
    num: 3,
    title: 'Подтвердите установку',
    body: (
      <p className="text-slate-500 text-xs leading-relaxed">
        В открывшемся окне Tampermonkey нажмите{' '}
        <strong className="text-slate-700">«Установить»</strong>. Скрипт активируется автоматически на
        всех страницах lenreg.ru.
      </p>
    ),
  },
  {
    num: 4,
    title: 'Откройте портал ЛО',
    body: (
      <p className="text-slate-500 text-xs leading-relaxed">
        Перейдите на страницу спецификации на{' '}
        <strong className="text-slate-700">lenreg.ru</strong>. В правом нижнем углу появится кнопка{' '}
        <strong className="text-slate-700">«₽»</strong> — виджет Price Helper готов к работе.
      </p>
    ),
  },
];

export default function InstallSteps() {
  return (
    <div className="space-y-3">
      {steps.map((step) => (
        <div key={step.num} className="flex gap-4">
          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center mt-0.5">
            {step.num}
          </div>
          <div className="flex-1 pb-4 border-b border-slate-100 last:border-0">
            <h4 className="font-semibold text-slate-800 text-sm mb-1">{step.title}</h4>
            {step.body}
          </div>
        </div>
      ))}
    </div>
  );
}
