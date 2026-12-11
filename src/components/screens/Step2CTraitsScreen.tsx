import React from 'react';
import {
  Colorimetry,
  ConsultationState,
  FaceShape,
  NasalBridge,
} from '../../data/matchglasses';

interface Step2CTraitsProps {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onBackToMethod: () => void;
  onComplete: () => void;
}

const FACE_SHAPES: { id: FaceShape; label: string; icon: string }[] = [
  { id: 'ovalado', label: 'Ovalado / Corazón', icon: 'face' },
  { id: 'redondo', label: 'Redondo', icon: 'circle' },
  { id: 'cuadrado', label: 'Cuadrado', icon: 'crop_square' },
  { id: 'diamante', label: 'Diamante', icon: 'change_history' },
];

const BRIDGES: { id: NasalBridge; label: string }[] = [
  { id: 'bajo', label: 'Puente bajo' },
  { id: 'medio', label: 'Puente medio' },
  { id: 'alto', label: 'Puente alto' },
];

const HAIR_PRESETS = [
  { id: 'Medio · Castaño cálido', label: 'Medio · Castaño cálido' },
  { id: 'Corto · Oscuro', label: 'Corto · Oscuro' },
  { id: 'Largo · Claro / Cobrizo', label: 'Largo · Claro / Cobrizo' },
];

const COLORIMETRIES: {
  id: Colorimetry;
  label: string;
  dots: [string, string];
}[] = [
  { id: 'calida', label: 'Cálida · Carey', dots: ['bg-light-primary', 'bg-accent'] },
  { id: 'fria', label: 'Fría · Plata', dots: ['bg-light-tertiary', 'bg-light-on-surface'] },
  { id: 'neutra', label: 'Neutra · Oliva', dots: ['bg-light-secondary', 'bg-success'] },
];

export const Step2CTraitsScreen: React.FC<Step2CTraitsProps> = ({
  state,
  onChange,
  onBackToMethod,
  onComplete,
}) => {
  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top Contextual Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBackToMethod}
          aria-label="Cambiar método"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-title text-title-sm text-light-on-surface">
            A partir de Rasgos
          </span>
          <span className="font-label text-label-sm text-light-primary">
            Paso 2C de 6 · Sin foto
          </span>
        </div>
        <button
          type="button"
          onClick={onBackToMethod}
          className="px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
        >
          Método
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-5 flex flex-col gap-5 pb-28">
        {/* Progress Bar */}
        <div
          className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden"
          aria-label="Progreso paso 2 de 6"
        >
          <div className="w-2/6 h-full rounded-full bg-light-primary transition-all duration-300" />
        </div>

        <section className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">
            Describe tus rasgos físicos
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
            Calculamos tu visagismo y colorimetría sin necesitar ninguna fotografía.
          </p>
        </section>

        {/* Block 1: Forma de rostro */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-sm text-light-on-surface">1. Forma de rostro</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {FACE_SHAPES.map((item) => {
              const selected = state.traits.rostro === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      traits: { ...prev.traits, rostro: item.id },
                    }))
                  }
                  className={`rounded-lg p-3 flex items-center gap-2.5 text-left transition-colors duration-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container border-2 border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-lg ${
                      selected ? 'text-light-on-secondary-container' : 'text-light-on-surface'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span
                    className={`font-label text-label-md ${
                      selected ? 'text-light-on-secondary-container' : 'text-light-on-surface'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Block 2: Rasgos y puente nasal */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-sm text-light-on-surface">
            2. Puente nasal y rasgos
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {BRIDGES.map((item) => {
              const selected = state.traits.puente === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      traits: { ...prev.traits, puente: item.id },
                    }))
                  }
                  className={`py-2.5 px-2 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container border-2 border-light-primary text-light-on-secondary-container'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Block 3: Cabello */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-sm text-light-on-surface">
            3. Cabello (volumen y tono)
          </h2>
          <div className="flex flex-wrap gap-2">
            {HAIR_PRESETS.map((item) => {
              const selected =
                state.traits.cabelloConfirmed === item.id ||
                (item.id === 'Medio · Castaño cálido' &&
                  state.traits.cabelloConfirmed === 'Castaño medio');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      traits: { ...prev.traits, cabelloConfirmed: item.id },
                    }))
                  }
                  className={`px-3.5 py-2 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container border-2 border-light-primary text-light-on-secondary-container'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Block 4: Colorimetría simplificada */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-sm text-light-on-surface">
            4. Colorimetría (piel y afinidad)
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {COLORIMETRIES.map((item) => {
              const selected = state.traits.colorimetria === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      traits: { ...prev.traits, colorimetria: item.id },
                    }))
                  }
                  className={`rounded-lg p-3 flex flex-col items-center gap-1.5 transition-colors duration-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container border-2 border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <div className="flex gap-1">
                    <span className={`w-3.5 h-3.5 rounded-full ${item.dots[0]}`} />
                    <span className={`w-3.5 h-3.5 rounded-full ${item.dots[1]}`} />
                  </div>
                  <span
                    className={`font-label text-label-sm whitespace-nowrap ${
                      selected ? 'text-light-on-secondary-container' : 'text-light-on-surface'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Sticky Bottom Action */}
      <footer className="sticky bottom-0 left-0 right-0 w-full px-page-margin py-4 bg-light-surface border-t border-light-outline-variant z-20">
        <button
          type="button"
          onClick={onComplete}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="font-label text-label-lg whitespace-nowrap">
            Ver diagnóstico estético
          </span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
};
