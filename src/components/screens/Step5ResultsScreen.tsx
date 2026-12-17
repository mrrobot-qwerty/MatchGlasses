import React, { useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { evaluatePrescription, rankFrames } from '../../data/matchglasses';
import type { ConsultationState, FrameProduct } from '../../data/matchglasses';
import { AgentRecommendationsPanel } from '../AgentRecommendationsPanel';
import { SmartImage } from '../SmartImage';

interface Step5ResultsProps {
  state: ConsultationState;
  session: Session | null;
  onOpenAccount: () => void;
  onGoToDiagnosis: () => void;
  onSelectFrame: (frameId: string, openTryOn?: boolean) => void;
  onBack: () => void;
  onTrySelected: () => void;
}

export const Step5ResultsScreen: React.FC<Step5ResultsProps> = ({
  state,
  session,
  onOpenAccount,
  onGoToDiagnosis,
  onSelectFrame,
  onBack,
  onTrySelected,
}) => {
  const [showAlternatives, setShowAlternatives] = useState(false);
  const { top6, alternatives } = rankFrames(state);
  const rxEval = evaluatePrescription(state.rx);

  const faceLabel =
    state.traits.rostro === 'ovalado'
      ? 'Ovalado/Corazón'
      : state.traits.rostro === 'redondo'
        ? 'Redondo'
        : state.traits.rostro === 'cuadrado'
          ? 'Cuadrado'
          : 'Diamante';

  const paletteLabel =
    state.traits.colorimetria === 'calida'
      ? 'Otoño Cálido'
      : state.traits.colorimetria === 'fria'
        ? 'Invierno Frío'
        : 'Neutro';

  const sizeLabel =
    state.tamano === 'grandes' ? 'Grande' : state.tamano === 'pequenas' ? 'Pequeña' : 'Mediana';

  const renderCard = (
    frame: FrameProduct & { matchScore: number; functionalScore: number },
    index: number
  ) => {
    const isSelected = state.selectedFrameId === frame.id;
    return (
      <button
        key={frame.id}
        type="button"
        onClick={() => onSelectFrame(frame.id, true)}
        className={`w-full text-left rounded-lg p-3.5 flex gap-3 items-center transition-colors duration-state-change ease-state-change cursor-pointer ${
          isSelected
            ? 'bg-light-secondary-container border-2 border-light-primary'
            : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
        }`}
      >
        <SmartImage
          src={frame.imageUrl}
          alt={`Top ${index + 1} ${frame.name}`}
          fallbackIcon="eyeglasses"
          className="w-20 h-16 rounded-md object-cover shrink-0 border border-light-outline-variant"
        />
        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-title text-title-sm truncate ${
                isSelected ? 'text-light-on-secondary-container' : 'text-light-on-surface'
              }`}
            >
              {index + 1}. {frame.name}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums shrink-0 ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container text-light-primary'
              }`}
            >
              {frame.matchScore}%
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {frame.tags.map((tag) => (
              <span
                key={tag}
                className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                  isSelected
                    ? 'bg-light-surface-container-lowest text-light-on-surface'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                {tag}
              </span>
            ))}
            <span className="px-2 py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
              {frame.badgeTag}
            </span>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top Contextual Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver a fórmula óptica"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-title text-title-sm text-light-on-surface">
            {session ? 'Asesoría con IA' : 'Top 6 de demostración'}
          </span>
          <span className="font-label text-label-sm text-light-primary">
            Paso 5 de 6 · Resultados
          </span>
        </div>
        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-5 flex flex-col gap-5 pb-28">
        {/* Progress Bar */}
        <div
          className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden"
          aria-label="Progreso paso 5 de 6"
        >
          <div className="w-5/6 h-full rounded-full bg-light-primary transition-all duration-300" />
        </div>

        {/* Heading + Filter Summary */}
        <section className="flex flex-col gap-2">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">
            {session ? 'Recomendaciones MatchGlasses' : 'Recomendaciones de demostración'}
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
            {session
              ? 'Usa el análisis de tu foto para consultar el catálogo real de distribuidores.'
              : `Catálogo de ejemplo filtrado por rostro ${faceLabel}, paleta ${paletteLabel}, talla ${sizeLabel} y fórmula ${rxEval.summaryTag}.`}
          </p>
        </section>

        {session && (
          <AgentRecommendationsPanel
            state={state}
            session={session}
            onOpenAccount={onOpenAccount}
            onGoToDiagnosis={onGoToDiagnosis}
          />
        )}

        {!session && (
          <>
            <section className="flex flex-col gap-3" aria-label="Listado de monturas de demostración">
              {top6.map((frame, i) => renderCard(frame, i))}
            </section>

            <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  explore
                </span>
                <h2 className="font-title text-title-sm text-light-on-surface">
                  Alternativas cercanas
                </h2>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Si buscas monturas más grandes o al aire, ampliamos a 4 opciones en titanio con
                adelgazamiento 1.74.
              </p>
              <button
                type="button"
                onClick={() => setShowAlternatives((v) => !v)}
                className="self-start px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                {showAlternatives ? 'Ocultar alternativas' : 'Ver alternativas cercanas'}
              </button>

              {showAlternatives && (
                <div className="flex flex-col gap-2.5 pt-1">
                  {alternatives.map((frame, i) => renderCard(frame, i + 6))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {!session && (
        <footer className="sticky bottom-0 left-0 right-0 w-full px-page-margin py-4 bg-light-surface border-t border-light-outline-variant z-20">
          <button
            type="button"
            onClick={onTrySelected}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              view_in_ar
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">
              Probar demo seleccionada en foto
            </span>
          </button>
        </footer>
      )}
    </div>
  );
};
