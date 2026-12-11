import React from 'react';
import {
  ConsultationState,
  EyewearType,
  HairLength,
  HairTone,
  SizePreference,
  STITCH_ASSETS,
  StyleLine,
  StylePreference,
} from '../../data/matchglasses';
import { SmartImage } from '../SmartImage';

interface Step1Props {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onNext: () => void;
  onOpenMenu: () => void;
}

const EYEWEAR_TYPES: { id: EyewearType; label: string; icon: string }[] = [
  { id: 'sol', label: 'Gafas de Sol', icon: 'wb_sunny' },
  { id: 'formula', label: 'Gafas de Fórmula', icon: 'eyeglasses' },
  { id: 'descanso', label: 'Filtro Luz Azul', icon: 'visibility' },
];

const STYLE_LINES: { id: StyleLine; label: string; icon: string }[] = [
  { id: 'femenina', label: 'Femenina', icon: 'female' },
  { id: 'masculina', label: 'Masculina', icon: 'male' },
  { id: 'unisex', label: 'Unisex', icon: 'transgender' },
];

const PREFERENCES: { id: StylePreference; label: string }[] = [
  { id: 'clasico', label: 'Clásico' },
  { id: 'moderno', label: 'Moderno' },
  { id: 'minimalista', label: 'Minimalista' },
  { id: 'deportivo', label: 'Deportivo' },
  { id: 'llamativo', label: 'Llamativo' },
];

const SIZES: { id: SizePreference; label: string }[] = [
  { id: 'grandes', label: 'Grandes' },
  { id: 'medianas', label: 'Medianas' },
  { id: 'pequenas', label: 'Pequeñas' },
];

const HAIR_LENGTHS: { id: HairLength; label: string }[] = [
  { id: 'corto', label: 'Corto' },
  { id: 'medio', label: 'Medio · Volumen' },
  { id: 'largo', label: 'Largo' },
];

const HAIR_TONES: { id: HairTone; label: string; swatchClass: string }[] = [
  { id: 'castano', label: 'Castaño cálido', swatchClass: 'bg-light-primary' },
  { id: 'negro', label: 'Negro', swatchClass: 'bg-light-on-surface' },
  { id: 'rubio', label: 'Rubio / Cobrizo', swatchClass: 'bg-accent' },
];

export const Step1StyleScreen: React.FC<Step1Props> = ({
  state,
  onChange,
  onNext,
  onOpenMenu,
}) => {
  const togglePref = (id: StylePreference) => {
    onChange((prev) => {
      const exists = prev.preferencias.includes(id);
      const nextPrefs = exists
        ? prev.preferencias.length > 1
          ? prev.preferencias.filter((p) => p !== id)
          : prev.preferencias
        : [...prev.preferencias, id];
      return { ...prev, preferencias: nextPrefs };
    });
  };

  const mapHairSummary = (largo: HairLength, tono: HairTone) => {
    const lLabel = largo === 'corto' ? 'Corto' : largo === 'largo' ? 'Largo' : 'Medio';
    const tLabel = tono === 'negro' ? 'Oscuro' : tono === 'rubio' ? 'Claro / Cobrizo' : 'Castaño medio';
    return `${tLabel} · ${lLabel}`;
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top App Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <SmartImage
            src={STITCH_ASSETS.logo}
            alt="Logo MatchGlasses"
            fallbackIcon="eyeglasses"
            className="w-9 h-9 rounded-full object-cover border border-light-outline-variant shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-title text-title-sm text-light-on-surface leading-none">
              MatchGlasses
            </span>
            <span className="font-label text-label-sm text-light-primary">
              Paso 1 de 6 · Estética
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Menú"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            menu
          </span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-5 flex flex-col gap-6 pb-28">
        {/* Progress Bar */}
        <div
          className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden"
          aria-label="Progreso paso 1 de 6"
        >
          <div className="w-1/6 h-full rounded-full bg-light-primary transition-all duration-300" />
        </div>

        {/* Section 1: Tipo de gafas */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">
              ¿Qué buscas hoy?
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Elige el tipo de gafas para iniciar tu asesoría de imagen.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 items-stretch">
            {EYEWEAR_TYPES.map((item) => {
              const selected = state.tipo === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, tipo: item.id }))}
                  aria-pressed={selected}
                  className={`h-full rounded-lg p-3 flex flex-col items-center justify-center text-center gap-2 transition-colors duration-state-change ease-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container border-2 border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-headline-md ${
                      selected ? 'text-light-on-secondary-container' : 'text-light-on-surface'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span
                    className={`font-title text-title-sm ${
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

        {/* Section 2: Línea de Estilo */}
        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-md text-light-on-surface">Línea de Estilo</h2>
          <div className="grid grid-cols-3 gap-3 items-stretch">
            {STYLE_LINES.map((item) => {
              const selected = state.linea === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, linea: item.id }))}
                  aria-pressed={selected}
                  className={`h-full rounded-lg p-3 flex flex-col items-center justify-center text-center gap-1.5 transition-colors duration-state-change ease-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container border-2 border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-headline-sm ${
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

        {/* Section 3: Preferencias */}
        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-md text-light-on-surface">Preferencias</h2>
          <div className="flex flex-wrap gap-2.5">
            {PREFERENCES.map((item) => {
              const selected = state.preferencias.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePref(item.id)}
                  aria-pressed={selected}
                  className={`inline-flex items-center justify-center px-4 py-2 rounded-full transition-colors duration-state-change ease-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-label text-label-md whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 4: Tamaño preferido */}
        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-md text-light-on-surface">Tamaño preferido</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {SIZES.map((item) => {
              const selected = state.tamano === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, tamano: item.id }))}
                  aria-pressed={selected}
                  className={`py-2.5 px-3 rounded-full transition-colors duration-state-change ease-state-change cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-label text-label-md whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 5: Cabello */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">Cabello</h2>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({ ...prev, cabelloAjustarLuego: !prev.cabelloAjustarLuego }))
              }
              aria-pressed={state.cabelloAjustarLuego}
              className={`px-3 py-1 rounded-full border transition-colors duration-state-change ease-state-change cursor-pointer ${
                state.cabelloAjustarLuego
                  ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                  : 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-high'
              }`}
            >
              <span className="font-label text-label-sm whitespace-nowrap">
                {state.cabelloAjustarLuego ? 'Se ajustará luego' : 'Ajustar luego'}
              </span>
            </button>
          </div>

          <div
            className={`flex flex-col gap-2.5 transition-opacity duration-state-change ${
              state.cabelloAjustarLuego ? 'opacity-45 pointer-events-none' : 'opacity-100'
            }`}
          >
            <div className="grid grid-cols-3 gap-2">
              {HAIR_LENGTHS.map((item) => {
                const selected = state.cabelloLargo === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        cabelloLargo: item.id,
                        traits: {
                          ...prev.traits,
                          cabelloConfirmed: mapHairSummary(item.id, prev.cabelloTono),
                        },
                      }))
                    }
                    className={`py-2 px-2.5 rounded-full transition-colors duration-state-change ease-state-change cursor-pointer ${
                      selected
                        ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              {HAIR_TONES.map((item) => {
                const selected = state.cabelloTono === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        cabelloTono: item.id,
                        traits: {
                          ...prev.traits,
                          cabelloConfirmed: mapHairSummary(prev.cabelloLargo, item.id),
                          colorimetria:
                            item.id === 'negro' ? 'fria' : item.id === 'rubio' ? 'neutra' : 'calida',
                        },
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors duration-state-change ease-state-change cursor-pointer ${
                      selected
                        ? 'bg-light-secondary-container text-light-on-secondary-container border-2 border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full border border-light-outline-variant ${item.swatchClass}`}
                    />
                    <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Action */}
      <footer className="sticky bottom-0 left-0 right-0 w-full px-page-margin py-4 bg-light-surface border-t border-light-outline-variant z-20">
        <button
          type="button"
          onClick={onNext}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="font-label text-label-lg whitespace-nowrap">Elegir método de análisis</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
};
