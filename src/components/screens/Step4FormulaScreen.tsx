import React from 'react';
import { ConsultationState, evaluatePrescription } from '../../data/matchglasses';

interface Step4FormulaProps {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onBack: () => void;
  onContinueWithFormula: () => void;
  onContinueWithoutFormula: () => void;
}

const PRESETS = [
  { label: 'Sin aumento', value: '0.00' },
  { label: 'Leve', value: '-1.25' },
  { label: 'Moderado', value: '-2.75' },
  { label: 'Alto', value: '-4.25' },
];

export const Step4FormulaScreen: React.FC<Step4FormulaProps> = ({
  state,
  onChange,
  onBack,
  onContinueWithFormula,
  onContinueWithoutFormula,
}) => {
  const rxEval = evaluatePrescription({ ...state.rx, skip: false });

  const updateRxField = (field: keyof ConsultationState['rx'], val: string) => {
    onChange((prev) => ({
      ...prev,
      rx: {
        ...prev.rx,
        skip: false,
        preset: null,
        [field]: val,
      },
    }));
  };

  const applyPreset = (val: string) => {
    onChange((prev) => ({
      ...prev,
      rx: {
        ...prev.rx,
        skip: false,
        preset: val,
        odSph: val,
        oiSph: val,
        odCyl: val === '0.00' ? '0.00' : prev.rx.odCyl === '0.00' ? '-0.75' : prev.rx.odCyl,
        oiCyl: val === '0.00' ? '0.00' : prev.rx.oiCyl === '0.00' ? '-0.75' : prev.rx.oiCyl,
      },
    }));
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top Contextual Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver al diagnóstico estético"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-title text-title-sm text-light-on-surface">Fórmula Óptica</span>
          <span className="font-label text-label-sm text-light-tertiary">Paso 4 de 6 · Fase 2</span>
        </div>
        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-5 flex flex-col gap-5 pb-36">
        {/* Progress Bar */}
        <div
          className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden"
          aria-label="Progreso paso 4 de 6"
        >
          <div className="w-4/6 h-full rounded-full bg-light-primary transition-all duration-300" />
        </div>

        <section className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">
            Ingresa tu Fórmula Óptica
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Validamos el grosor del lente y el soporte de la montura según tus dioptrías.
          </p>
        </section>

        {/* Ojo Derecho (OD) */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
          <h2 className="font-title text-title-md text-light-on-surface">Ojo Derecho (OD)</h2>
          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">Esfera</span>
              <input
                type="text"
                value={state.rx.odSph}
                onChange={(e) => updateRxField('odSph', e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-2.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">Cilindro</span>
              <input
                type="text"
                value={state.rx.odCyl}
                onChange={(e) => updateRxField('odCyl', e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-2.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Eje (opc.)
              </span>
              <input
                type="text"
                value={state.rx.odAxis}
                onChange={(e) => updateRxField('odAxis', e.target.value)}
                placeholder="0°–180°"
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-2.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>
        </section>

        {/* Ojo Izquierdo (OI) */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
          <h2 className="font-title text-title-md text-light-on-surface">Ojo Izquierdo (OI)</h2>
          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">Esfera</span>
              <input
                type="text"
                value={state.rx.oiSph}
                onChange={(e) => updateRxField('oiSph', e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-2.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">Cilindro</span>
              <input
                type="text"
                value={state.rx.oiCyl}
                onChange={(e) => updateRxField('oiCyl', e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-2.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Eje (opc.)
              </span>
              <input
                type="text"
                value={state.rx.oiAxis}
                onChange={(e) => updateRxField('oiAxis', e.target.value)}
                placeholder="0°–180°"
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-2.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>
        </section>

        {/* Quick Approximate Level Selector */}
        <section className="flex flex-col gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant">
            ¿No sabes tu fórmula? · Nivel aproximado
          </span>
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => {
              const selected =
                state.rx.preset === preset.value ||
                (state.rx.odSph === preset.value && state.rx.oiSph === preset.value);
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => applyPreset(preset.value)}
                  className={`py-2 px-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container border-2 border-light-primary text-light-on-secondary-container'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Live Functional Evaluation Banner */}
        <div className="rounded-lg bg-light-tertiary-container border border-light-tertiary p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-light-tertiary text-light-on-tertiary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-title-sm text-light-on-tertiary-container tabular-nums">
              {rxEval.bannerTitle}
            </span>
            <span className="font-body text-body-sm text-light-on-tertiary-container">
              {rxEval.bannerDetail}
            </span>
          </div>
        </div>

        {/* Size vs Formula Reconciliation Note */}
        <div className="rounded-lg bg-warning-container text-on-warning-container border border-warning p-3.5 flex items-start gap-2.5">
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
            info
          </span>
          <p className="font-body text-body-sm text-pretty">
            Conciliación tamaño vs. fórmula:{' '}
            {state.tamano === 'grandes' && rxEval.isHigh
              ? 'elegiste monturas grandes con fórmula alta; priorizaremos aros en acetato para disimular el espesor lateral.'
              : 'si prefieres monturas grandes con fórmula alta, priorizaremos aros medianos/completos para evitar bordes gruesos.'}
          </p>
        </div>
      </main>

      {/* Sticky Bottom Dual Action */}
      <footer className="sticky bottom-0 left-0 right-0 w-full px-page-margin py-3.5 bg-light-surface border-t border-light-outline-variant z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={onContinueWithFormula}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="font-label text-label-lg whitespace-nowrap">
            Ver Top 6 recomendaciones
          </span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
        <button
          type="button"
          onClick={onContinueWithoutFormula}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="font-label text-label-md whitespace-nowrap">
            Continuar sin insertar fórmula
          </span>
        </button>
      </footer>
    </div>
  );
};
