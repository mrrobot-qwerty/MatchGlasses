import React from 'react';
import {
  ConsultationState,
  StepId,
  TOP_6_FRAMES,
  ALTERNATIVE_FRAMES,
} from '../data/matchglasses';
import { SmartImage } from './SmartImage';

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  state: ConsultationState;
  onNavigate: (step: StepId) => void;
  onSelectFavorite: (frameId: string) => void;
  onOpenAccount: () => void;
  onReset: () => void;
}

const STEPS: { id: StepId; label: string; sub: string }[] = [
  { id: 'step1', label: '1. Tipo y Línea Estética', sub: 'Preferencias iniciales' },
  { id: 'step2', label: '2. Método de Análisis', sub: 'Cámara, galería o rasgos' },
  { id: 'step3', label: '3. Diagnóstico Estético', sub: 'Rostro y colorimetría' },
  { id: 'step4', label: '4. Fórmula Óptica', sub: 'Dioptrías e índice' },
  { id: 'step5', label: '5. Top 6 Recomendaciones', sub: 'Monturas filtradas' },
  { id: 'step6', label: '6. Prueba en Foto AR', sub: 'Ajuste y decisión' },
];

export const MenuDrawer: React.FC<MenuDrawerProps> = ({
  open,
  onClose,
  state,
  onNavigate,
  onSelectFavorite,
  onOpenAccount,
  onReset,
}) => {
  if (!open) return null;

  const allFrames = [...TOP_6_FRAMES, ...ALTERNATIVE_FRAMES];
  const favoriteFrames = allFrames.filter((f) => state.favorites.includes(f.id));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Menú de asesoría MatchGlasses"
    >
      <div className="w-full max-w-xs bg-light-surface h-full border-l border-light-outline-variant p-5 flex flex-col justify-between overflow-y-auto">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <span className="font-headline text-headline-sm text-light-on-surface">
              MatchGlasses
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar menú"
              className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center text-light-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          </div>

          <nav className="flex flex-col gap-1.5" aria-label="Pasos de asesoría">
            <span className="font-label text-label-sm text-light-on-surface-variant mb-1">
              Ir a paso
            </span>
            {STEPS.map((s) => {
              const active = state.currentStep === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onNavigate(s.id);
                    onClose();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex flex-col transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-primary'
                      : 'hover:bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  <span className="font-title text-title-sm">{s.label}</span>
                  <span className="font-body text-body-sm opacity-80">{s.sub}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenAccount}
            className="w-full text-left px-3 py-2.5 rounded-lg flex flex-row items-center gap-2.5 bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low text-light-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              account_circle
            </span>
            <span className="font-title text-title-sm">Mi cuenta y consultas</span>
          </button>

          <section className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Favoritos ({favoriteFrames.length})
            </span>
            {favoriteFrames.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Marca el corazón en el probador para guardar monturas favoritas.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {favoriteFrames.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onSelectFavorite(f.id);
                      onClose();
                    }}
                    className="w-full p-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex items-center gap-2.5 text-left hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <SmartImage
                      src={f.imageUrl}
                      alt={f.name}
                      className="w-12 h-9 rounded-sm object-cover shrink-0"
                    />
                    <span className="font-title text-title-sm text-light-on-surface truncate">
                      {f.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        <button
          type="button"
          onClick={() => {
            onReset();
            onClose();
          }}
          className="mt-6 w-full py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
        >
          Reiniciar asesoría
        </button>
      </div>
    </div>
  );
};
