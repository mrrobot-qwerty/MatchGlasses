import React, { useState } from 'react';
import {
  Colorimetry,
  ConsultationState,
  FaceShape,
  getDiagnosisDetails,
  STITCH_ASSETS,
} from '../../data/matchglasses';
import { SmartImage } from '../SmartImage';

interface Step3DiagnosisProps {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onBackToMethod: () => void;
  onNext: () => void;
}

const FACE_OPTIONS: { id: FaceShape; label: string }[] = [
  { id: 'ovalado', label: 'Ovalado / Corazón' },
  { id: 'redondo', label: 'Redondo' },
  { id: 'cuadrado', label: 'Cuadrado' },
  { id: 'diamante', label: 'Diamante' },
];

const HAIR_OPTIONS = ['Castaño medio', 'Oscuro', 'Claro'];

const COLOR_OPTIONS: { id: Colorimetry; label: string }[] = [
  { id: 'calida', label: 'Otoño Cálido' },
  { id: 'fria', label: 'Invierno Frío' },
  { id: 'neutra', label: 'Neutro' },
];

export const Step3DiagnosisScreen: React.FC<Step3DiagnosisProps> = ({
  state,
  onChange,
  onBackToMethod,
  onNext,
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const diagnosis = getDiagnosisDetails(state);
  const portraitUrl = state.photoDataUrl || STITCH_ASSETS.portrait;

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top Contextual Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBackToMethod}
          aria-label="Cambiar método de análisis"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-title text-title-sm text-light-on-surface">
            Diagnóstico Estético
          </span>
          <span className="font-label text-label-sm text-light-primary">
            Paso 3 de 6 · Foto o rasgos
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
          aria-label="Progreso paso 3 de 6"
        >
          <div className="w-3/6 h-full rounded-full bg-light-primary transition-all duration-300" />
        </div>

        {/* Portrait + Colorimetry Swatches */}
        <section className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
          <SmartImage
            src={portraitUrl}
            alt="Retrato analizado para visagismo y colorimetría"
            fallbackIcon="face"
            className="w-full h-64 object-cover object-top"
          />
          {/* Left Warm Tone Swatches */}
          <div className="absolute left-3 bottom-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-2 flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">Subtono</span>
            <div className="flex items-center gap-1.5">
              {diagnosis.subtones.map((sw) => (
                <span
                  key={sw.name}
                  title={sw.name}
                  style={{ backgroundColor: sw.color }}
                  className="w-4 h-4 rounded-sm border border-light-outline-variant"
                />
              ))}
            </div>
          </div>

          {/* Right Palette Swatches */}
          <div className="absolute right-3 bottom-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-2 flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Paleta ideal
            </span>
            <div className="grid grid-cols-3 gap-1">
              {diagnosis.palette.map((sw) => (
                <span
                  key={sw.name}
                  title={sw.name}
                  style={{ backgroundColor: sw.color }}
                  className="w-4 h-4 rounded-sm border border-light-outline-variant/40"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Diagnostic Cards */}
        <section className="flex flex-col gap-3">
          {/* Card 1: Rostro */}
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                face
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-title text-title-sm text-light-on-surface">Rostro</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {diagnosis.rostroText}
              </p>
            </div>
          </article>

          {/* Card 2: Colorimetría */}
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                palette
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-title text-title-sm text-light-on-surface">Colorimetría</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {diagnosis.colorimetriaText}
              </p>
            </div>
          </article>

          {/* Card 3: Sugerencia */}
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                lightbulb
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-title text-title-sm text-light-on-surface">Sugerencia</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {diagnosis.sugerenciaText}
              </p>
            </div>
          </article>
        </section>

        {/* Edit or Confirm Traits & Hair */}
        <section className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setEditOpen((v) => !v)}
            aria-expanded={editOpen}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              edit
            </span>
            <span className="font-label text-label-md">Editar rasgos y cabello</span>
          </button>

          {editOpen && (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Forma del rostro
                </span>
                <div className="flex flex-wrap gap-2">
                  {FACE_OPTIONS.map((opt) => {
                    const active = state.traits.rostro === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            traits: { ...prev.traits, rostro: opt.id },
                          }))
                        }
                        className={`px-3 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                          active
                            ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Cabello confirmado
                </span>
                <div className="flex flex-wrap gap-2">
                  {HAIR_OPTIONS.map((opt) => {
                    const active =
                      state.traits.cabelloConfirmed === opt ||
                      (opt === 'Castaño medio' &&
                        state.traits.cabelloConfirmed.includes('Castaño'));
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            traits: { ...prev.traits, cabelloConfirmed: opt },
                          }))
                        }
                        className={`px-3 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                          active
                            ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Colorimetría confirmada
                </span>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((opt) => {
                    const active = state.traits.colorimetria === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            traits: { ...prev.traits, colorimetria: opt.id },
                          }))
                        }
                        className={`px-3 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                          active
                            ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Sticky Bottom Action */}
      <footer className="sticky bottom-0 left-0 right-0 w-full px-page-margin py-4 bg-light-surface border-t border-light-outline-variant z-20">
        <button
          type="button"
          onClick={onNext}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="font-label text-label-lg whitespace-nowrap">
            Continuar a fórmula óptica
          </span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
};
