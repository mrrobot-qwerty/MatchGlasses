import React from 'react';
import { AnalysisMethod, ConsultationState, STITCH_ASSETS, StepId } from '../../data/matchglasses';
import { SmartImage } from '../SmartImage';

interface Step2MethodProps {
  state: ConsultationState;
  onSelectMethod: (method: AnalysisMethod, nextStep: StepId) => void;
  onBack: () => void;
}

export const Step2MethodScreen: React.FC<Step2MethodProps> = ({
  state,
  onSelectMethod,
  onBack,
}) => {
  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top Contextual Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver al paso 1"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex items-center gap-2">
          <SmartImage
            src={STITCH_ASSETS.logo}
            alt="Logo MatchGlasses"
            fallbackIcon="eyeglasses"
            className="w-7 h-7 rounded-full object-cover border border-light-outline-variant"
          />
          <div className="flex flex-col">
            <span className="font-title text-title-sm text-light-on-surface leading-none">
              Método de Análisis
            </span>
            <span className="font-label text-label-sm text-light-primary">
              Paso 2 de 6 · Estética
            </span>
          </div>
        </div>
        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-5 flex flex-col gap-5 pb-24">
        {/* Progress Bar */}
        <div
          className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden"
          aria-label="Progreso paso 2 de 6"
        >
          <div className="w-2/6 h-full rounded-full bg-light-primary transition-all duration-300" />
        </div>

        <section className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">
            ¿Cómo quieres hacer tu análisis estético?
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Elige la opción más cómoda para ti. Puedes cambiar de método en cualquier momento.
          </p>
        </section>

        {/* 3 Differentiated Method Cards */}
        <section className="flex flex-col gap-3" aria-label="Opciones de análisis estético">
          {/* Option A: Tomar foto */}
          <button
            type="button"
            onClick={() => onSelectMethod('camara', 'step2a')}
            className={`w-full text-left rounded-lg p-4 flex items-center gap-3.5 transition-colors duration-state-change ease-state-change cursor-pointer ${
              state.metodo === 'camara'
                ? 'bg-light-secondary-container border-2 border-light-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                state.metodo === 'camara'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container text-light-primary'
              }`}
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                photo_camera
              </span>
            </div>
            <div className="flex-1 flex flex-col gap-0.5">
              <div className="flex items-center justify-between gap-2">
                <h2
                  className={`font-title text-title-md ${
                    state.metodo === 'camara'
                      ? 'text-light-on-secondary-container'
                      : 'text-light-on-surface'
                  }`}
                >
                  Tomar foto
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap">
                  Más rápido
                </span>
              </div>
              <p
                className={`font-body text-body-sm text-pretty ${
                  state.metodo === 'camara'
                    ? 'text-light-on-secondary-container'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Cámara en tiempo real con guía facial e iluminación.
              </p>
            </div>
            <span
              className={`material-symbols-outlined text-title-lg shrink-0 ${
                state.metodo === 'camara' ? 'text-light-primary' : 'text-light-on-surface-variant'
              }`}
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>

          {/* Option B: Subir foto */}
          <button
            type="button"
            onClick={() => onSelectMethod('galeria', 'step2b')}
            className={`w-full text-left rounded-lg p-4 flex items-center gap-3.5 transition-colors duration-state-change ease-state-change cursor-pointer ${
              state.metodo === 'galeria'
                ? 'bg-light-secondary-container border-2 border-light-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                state.metodo === 'galeria'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container text-light-primary'
              }`}
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                photo_library
              </span>
            </div>
            <div className="flex-1 flex flex-col gap-0.5">
              <h2
                className={`font-title text-title-md ${
                  state.metodo === 'galeria'
                    ? 'text-light-on-secondary-container'
                    : 'text-light-on-surface'
                }`}
              >
                Subir foto
              </h2>
              <p
                className={`font-body text-body-sm text-pretty ${
                  state.metodo === 'galeria'
                    ? 'text-light-on-secondary-container'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Elige una imagen de tu galería, encuadra y valida la luz.
              </p>
            </div>
            <span
              className={`material-symbols-outlined text-title-lg shrink-0 ${
                state.metodo === 'galeria' ? 'text-light-primary' : 'text-light-on-surface-variant'
              }`}
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>

          {/* Option C: A partir de rasgos */}
          <button
            type="button"
            onClick={() => onSelectMethod('rasgos', 'step2c')}
            className={`w-full text-left rounded-lg p-4 flex items-center gap-3.5 transition-colors duration-state-change ease-state-change cursor-pointer ${
              state.metodo === 'rasgos'
                ? 'bg-light-secondary-container border-2 border-light-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                state.metodo === 'rasgos'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container text-light-primary'
              }`}
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                tune
              </span>
            </div>
            <div className="flex-1 flex flex-col gap-0.5">
              <h2
                className={`font-title text-title-md ${
                  state.metodo === 'rasgos'
                    ? 'text-light-on-secondary-container'
                    : 'text-light-on-surface'
                }`}
              >
                A partir de rasgos
              </h2>
              <p
                className={`font-body text-body-sm text-pretty ${
                  state.metodo === 'rasgos'
                    ? 'text-light-on-secondary-container'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Selecciona forma de rostro, puente nasal, cabello y tonos sin usar foto.
              </p>
            </div>
            <span
              className={`material-symbols-outlined text-title-lg shrink-0 ${
                state.metodo === 'rasgos' ? 'text-light-primary' : 'text-light-on-surface-variant'
              }`}
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>
        </section>

        {/* Privacy Notice */}
        <div className="rounded-lg bg-success-container text-on-success-container border border-success p-3.5 flex items-start gap-2.5">
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
            verified_user
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-title-sm">Procesamiento local 100% privado</span>
            <span className="font-body text-body-sm text-pretty">
              Tus fotos no se suben a servidores externos y puedes cambiar de método en cualquier paso.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};
