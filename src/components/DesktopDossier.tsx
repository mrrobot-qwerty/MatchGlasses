import React from 'react';
import {
  ConsultationState,
  evaluatePrescription,
  getDiagnosisDetails,
  rankFrames,
  StepId,
  STITCH_ASSETS,
} from '../data/matchglasses';
import { SmartImage } from './SmartImage';

interface DesktopDossierProps {
  state: ConsultationState;
  onNavigate: (step: StepId) => void;
  onSelectFrame: (frameId: string) => void;
}

const STEP_NAV: { id: StepId; num: string; label: string }[] = [
  { id: 'step1', num: '01', label: 'Tipo y Línea Estética' },
  { id: 'step2', num: '02', label: 'Método de Análisis' },
  { id: 'step3', num: '03', label: 'Diagnóstico Estético' },
  { id: 'step4', num: '04', label: 'Fórmula Óptica' },
  { id: 'step5', num: '05', label: 'Top 6 Recomendaciones' },
  { id: 'step6', num: '06', label: 'Prueba en Foto AR' },
];

export const DesktopDossier: React.FC<DesktopDossierProps> = ({
  state,
  onNavigate,
  onSelectFrame,
}) => {
  const diagnosis = getDiagnosisDetails(state);
  const rxEval = evaluatePrescription(state.rx);
  const { top6 } = rankFrames(state);
  const isDark = state.currentStep === 'step2a';

  return (
    <aside
      className={`hidden lg:flex flex-col gap-5 w-80 shrink-0 rounded-xl p-5 border self-start sticky top-6 ${
        isDark
          ? 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface'
          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
      }`}
      aria-label="Resumen de asesoría"
    >
      <div className="flex items-center gap-3 pb-3 border-b border-current/10">
        <SmartImage
          src={STITCH_ASSETS.logo}
          alt="Logo MatchGlasses"
          className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
        />
        <div>
          <h2 className="font-headline text-headline-sm leading-tight">Ficha de Asesoría</h2>
          <p className={`font-body text-body-sm ${isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'}`}>
            Visagismo, colorimetría y óptica
          </p>
        </div>
      </div>

      {/* 6-step Progress Rail */}
      <nav className="flex flex-col gap-1" aria-label="Progreso de 6 pasos">
        {STEP_NAV.map((item) => {
          const isCurrent =
            state.currentStep === item.id ||
            (item.id === 'step2' &&
              ['step2a', 'step2b', 'step2c'].includes(state.currentStep));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2.5 transition-colors cursor-pointer ${
                isCurrent
                  ? isDark
                    ? 'bg-dark-secondary-container text-dark-on-secondary-container'
                    : 'bg-light-secondary-container text-light-on-secondary-container'
                  : isDark
                    ? 'hover:bg-dark-surface-container-high text-dark-on-surface-variant'
                    : 'hover:bg-light-surface-container-low text-light-on-surface-variant'
              }`}
            >
              <span className="font-mono text-label-sm tabular-nums opacity-75">{item.num}</span>
              <span className="font-title text-title-sm truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Live Consultation Profile */}
      <div
        className={`rounded-lg p-3.5 flex flex-col gap-2 text-body-sm border ${
          isDark
            ? 'bg-dark-surface-container-low border-dark-outline-variant'
            : 'bg-light-surface-container-low border-light-outline-variant'
        }`}
      >
        <div className="flex justify-between gap-2">
          <span className="opacity-75">Tipo</span>
          <span className="font-semibold capitalize">{state.tipo}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="opacity-75">Rostro</span>
          <span className="font-semibold capitalize">{state.traits.rostro}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="opacity-75">Paleta</span>
          <span className="font-semibold truncate max-w-[160px]">{diagnosis.colorimetriaText.split(' (')[0]}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="opacity-75">Índice</span>
          <span className="font-mono tabular-nums font-semibold">{rxEval.recommendedIndex}</span>
        </div>
      </div>

      {/* Quick Frame Switcher */}
      <div className="flex flex-col gap-2">
        <span className={`font-label text-label-sm ${isDark ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'}`}>
          Top 3 recomendadas
        </span>
        <div className="flex flex-col gap-1.5">
          {top6.slice(0, 3).map((f) => {
            const active = state.selectedFrameId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectFrame(f.id)}
                className={`p-2 rounded-lg flex items-center gap-2.5 border text-left transition-colors cursor-pointer ${
                  active
                    ? isDark
                      ? 'bg-dark-secondary-container border-dark-primary'
                      : 'bg-light-secondary-container border-light-primary'
                    : isDark
                      ? 'bg-dark-surface-container-low border-dark-outline-variant hover:bg-dark-surface-container-high'
                      : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <SmartImage
                  src={f.imageUrl}
                  alt={f.name}
                  className="w-11 h-8 rounded-sm object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-title text-title-sm truncate">{f.name}</div>
                </div>
                <span className="font-label text-label-sm tabular-nums">{f.matchScore}%</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
