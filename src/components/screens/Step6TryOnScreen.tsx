import React, { useMemo, useRef, useState } from 'react';
import {
  buildFrameReason,
  ConsultationState,
  evaluatePrescription,
  rankFrames,
  SizeComparison,
  STITCH_ASSETS,
} from '../../data/matchglasses';
import { FrameOverlaySvg } from '../FrameOverlaySvg';
import { SmartImage } from '../SmartImage';

interface Step6TryOnProps {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onBack: () => void;
  onUploadPhotoLater: () => void;
}

export const Step6TryOnScreen: React.FC<Step6TryOnProps> = ({
  state,
  onChange,
  onBack,
  onUploadPhotoLater,
}) => {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteConfirmed, setQuoteConfirmed] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [lensTreatment, setLensTreatment] = useState<'ar' | 'blue' | 'photo'>('ar');
  const draggingRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  const { top6, alternatives } = useMemo(() => rankFrames(state), [state]);
  const allFrames = useMemo(() => [...top6, ...alternatives], [top6, alternatives]);
  const selectedFrame =
    allFrames.find((f) => f.id === state.selectedFrameId) || top6[0];
  const rxEval = useMemo(() => evaluatePrescription(state.rx), [state.rx]);

  const isFavorite = state.favorites.includes(selectedFrame.id);

  const sizeDelta =
    state.tryOn.sizeCmp === 'pequena' ? -4 : state.tryOn.sizeCmp === 'grande' ? 4 : 0;
  const sizeScale =
    state.tryOn.sizeCmp === 'pequena' ? 0.91 : state.tryOn.sizeCmp === 'grande' ? 1.11 : 1.0;

  const adjustedFunctional = Math.max(
    75,
    Math.min(
      99,
      selectedFrame.functionalScore -
        (state.tryOn.sizeCmp === 'grande' && rxEval.isHigh ? 4 : 0)
    )
  );

  // Show the photorealistic Stitch AR image when using default portrait + default Carey Acetato with zero manual adjustment
  const isDefaultPhotorealisticAr =
    state.tryOn.viewMode === 'foto' &&
    !state.photoDataUrl &&
    selectedFrame.id === 'carey-acetato' &&
    state.tryOn.offsetY === 0 &&
    state.tryOn.offsetX === 0 &&
    state.tryOn.scale === 1 &&
    state.tryOn.sizeCmp === 'mediana';

  const activeImageSrc =
    state.tryOn.viewMode === 'referencia'
      ? selectedFrame.imageUrl
      : isDefaultPhotorealisticAr
        ? STITCH_ASSETS.portraitAr
        : state.photoDataUrl || STITCH_ASSETS.portrait;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? null : curr)), 2800);
  };

  const toggleFavorite = () => {
    onChange((prev) => {
      const exists = prev.favorites.includes(selectedFrame.id);
      const nextFavs = exists
        ? prev.favorites.filter((id) => id !== selectedFrame.id)
        : [...prev.favorites, selectedFrame.id];
      showToast(
        exists ? 'Eliminada de tus favoritos' : `${selectedFrame.name} guardada en favoritos`
      );
      return { ...prev, favorites: nextFavs };
    });
  };

  const handleShare = async () => {
    const summary = `MatchGlasses — Mi recomendación ideal: ${selectedFrame.shortName} (${selectedFrame.matchScore}% Estética | ${adjustedFunctional}% Funcional). Puente ${selectedFrame.bridgeMm} mm · Ancho ${selectedFrame.widthMm + sizeDelta} mm · Índice ${rxEval.recommendedIndex}.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Mi asesoría MatchGlasses', text: summary });
        showToast('Resumen compartido');
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
        showToast('Resumen copiado al portapapeles');
      } else {
        showToast('Resumen listo para compartir');
      }
    } catch {
      showToast('Resumen listo');
    }
  };

  const adjustPosition = (dy: number) => {
    onChange((prev) => ({
      ...prev,
      tryOn: {
        ...prev.tryOn,
        viewMode: 'foto',
        offsetY: Math.max(-40, Math.min(40, prev.tryOn.offsetY + dy)),
      },
    }));
  };

  const adjustScale = (ds: number) => {
    onChange((prev) => ({
      ...prev,
      tryOn: {
        ...prev.tryOn,
        viewMode: 'foto',
        scale: Math.max(0.75, Math.min(1.3, Number((prev.tryOn.scale + ds).toFixed(2)))),
      },
    }));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (state.tryOn.viewMode !== 'foto') return;
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: state.tryOn.offsetX,
      origY: state.tryOn.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    onChange((prev) => ({
      ...prev,
      tryOn: {
        ...prev.tryOn,
        offsetX: Math.max(-36, Math.min(36, draggingRef.current!.origX + dx)),
        offsetY: Math.max(-40, Math.min(40, draggingRef.current!.origY + dy)),
      },
    }));
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const indexPrice =
    rxEval.recommendedIndex === '1.74'
      ? 290000
      : rxEval.recommendedIndex === '1.67'
        ? 210000
        : rxEval.recommendedIndex === '1.61'
          ? 150000
          : 95000;
  const treatmentPrice = lensTreatment === 'photo' ? 140000 : lensTreatment === 'blue' ? 75000 : 0;
  const totalCop = selectedFrame.priceCop + indexPrice + treatmentPrice;
  const formatCop = (n: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface relative">
      {/* Top Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver a recomendaciones"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-title text-title-sm text-light-on-surface">
            Prueba en Foto y Decisión
          </span>
          <span className="font-label text-label-sm text-light-primary">
            Paso 6 de 6 · Decisión
          </span>
        </div>
        <button
          type="button"
          onClick={toggleFavorite}
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          aria-pressed={isFavorite}
          className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors duration-state-change ease-state-change cursor-pointer ${
            isFavorite
              ? 'bg-light-secondary-container text-light-primary border-light-primary'
              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-lg ${
              isFavorite ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            favorite
          </span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin py-4 flex flex-col gap-4 pb-28">
        {/* Progress Bar */}
        <div
          className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden"
          aria-label="Progreso paso 6 de 6"
        >
          <div className="w-full h-full rounded-full bg-light-primary" />
        </div>

        {/* Toast Notification */}
        {toastMsg && (
          <div
            role="status"
            className="rounded-lg bg-light-inverse-surface text-light-inverse-on-surface px-3.5 py-2 font-label text-label-sm flex items-center justify-between"
          >
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Mode Toggle: Foto vs Vista Referencia */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-title text-title-md text-light-on-surface truncate">
            {selectedFrame.shortName}
          </span>
          <div className="inline-flex rounded-full bg-light-surface-container-lowest border border-light-outline-variant p-0.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  tryOn: { ...prev.tryOn, viewMode: 'foto' },
                }))
              }
              className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                state.tryOn.viewMode === 'foto'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Tu foto
            </button>
            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  tryOn: { ...prev.tryOn, viewMode: 'referencia' },
                }))
              }
              className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                state.tryOn.viewMode === 'referencia'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Referencia
            </button>
          </div>
        </div>

        {/* AR Try-On Viewport */}
        <section
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low select-none ${
            state.tryOn.viewMode === 'foto' ? 'touch-none cursor-grab active:cursor-grabbing' : ''
          }`}
        >
          <SmartImage
            src={activeImageSrc}
            alt={`Probador virtual AR con montura ${selectedFrame.name}`}
            fallbackIcon="eyeglasses"
            className="w-full h-64 object-cover object-top"
          />

          {/* Live Vector Eyewear Overlay when not using default baked AR image */}
          {state.tryOn.viewMode === 'foto' && !isDefaultPhotorealisticAr && (
            <FrameOverlaySvg
              frame={selectedFrame}
              offsetX={state.tryOn.offsetX}
              offsetY={state.tryOn.offsetY}
              scale={state.tryOn.scale * sizeScale}
            />
          )}

          {/* AR Badge */}
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-dark-surface text-dark-on-surface border border-dark-outline-variant inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-body-md text-dark-primary" aria-hidden="true">
              view_in_ar
            </span>
            <span className="font-label text-label-sm">AR</span>
          </div>

          {/* Size Comparison Toggle */}
          <div className="absolute top-3 left-3 inline-flex rounded-full bg-light-surface-container-lowest border border-light-outline-variant p-0.5">
            {(['pequena', 'mediana', 'grande'] as SizeComparison[]).map((sz) => {
              const label =
                sz === 'pequena' ? 'Pequeña' : sz === 'mediana' ? 'Mediana' : 'Grande';
              const active = state.tryOn.sizeCmp === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      tryOn: { ...prev.tryOn, viewMode: 'foto', sizeCmp: sz },
                    }))
                  }
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Compatibility Bar */}
          <div className="absolute inset-x-3 bottom-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Compatibilidad
            </span>
            <span className="font-title text-title-sm text-light-primary tabular-nums">
              {selectedFrame.matchScore}% Estética | {adjustedFunctional}% Funcional
            </span>
          </div>
        </section>

        {/* Fine-Tuning Position & Size Controls */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-3.5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-sm text-light-on-surface">
              Ajuste fino en rostro
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Puente {selectedFrame.bridgeMm} mm · Ancho {selectedFrame.widthMm + sizeDelta} mm
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => adjustPosition(-4)}
              className="py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center gap-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_upward
              </span>
              <span>Subir</span>
            </button>
            <button
              type="button"
              onClick={() => adjustPosition(4)}
              className="py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center gap-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                arrow_downward
              </span>
              <span>Bajar</span>
            </button>
            <button
              type="button"
              onClick={() => adjustScale(0.05)}
              className="py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center gap-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                zoom_in
              </span>
              <span>+ Escala</span>
            </button>
            <button
              type="button"
              onClick={() => adjustScale(-0.05)}
              className="py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center gap-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                zoom_out
              </span>
              <span>- Escala</span>
            </button>
          </div>
        </section>

        {/* Why this frame works + Upload Photo Later option */}
        <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-3.5 flex flex-col gap-2.5">
          <div className="flex items-start gap-3">
            <span
              className="material-symbols-outlined text-title-lg text-light-primary shrink-0"
              aria-hidden="true"
            >
              auto_awesome
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              {buildFrameReason(selectedFrame, state, rxEval)}
            </p>
          </div>
          <button
            type="button"
            onClick={onUploadPhotoLater}
            className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-body-md text-light-primary"
              aria-hidden="true"
            >
              add_a_photo
            </span>
            <span>Subir foto después</span>
          </button>
        </article>
      </main>

      {/* Sticky Bottom Decision Actions */}
      <footer className="sticky bottom-0 left-0 right-0 w-full px-page-margin py-4 bg-light-surface border-t border-light-outline-variant z-20 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            share
          </span>
          <span className="font-label text-label-md whitespace-nowrap">Compartir</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setQuoteConfirmed(false);
            setQuoteOpen(true);
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            storefront
          </span>
          <span className="font-label text-label-md whitespace-nowrap">Comprar / cotizar</span>
        </button>
      </footer>

      {/* Optical Quote & Checkout Modal */}
      {quoteOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cotización de montura y lentes"
        >
          <div className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Resumen de Cotización
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedFrame.shortName} · {selectedFrame.material}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteOpen(false)}
                aria-label="Cerrar cotización"
                className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>

            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-3.5 flex flex-col gap-2">
              <div className="flex justify-between text-body-sm">
                <span className="text-light-on-surface-variant">Montura ({selectedFrame.widthMm + sizeDelta} mm)</span>
                <span className="font-mono tabular-nums text-light-on-surface">
                  {formatCop(selectedFrame.priceCop)}
                </span>
              </div>
              <div className="flex justify-between text-body-sm">
                <span className="text-light-on-surface-variant">
                  Lentes Índice {rxEval.recommendedIndex} ({state.rx.skip ? 'Neutro' : rxEval.levelLabel})
                </span>
                <span className="font-mono tabular-nums text-light-on-surface">
                  {formatCop(indexPrice)}
                </span>
              </div>

              <div className="pt-2 border-t border-light-outline-variant flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface">
                  Tratamiento óptico
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'ar' as const, label: 'Antirreflejo', extra: 'Incluido' },
                    { id: 'blue' as const, label: 'Luz Azul', extra: '+$75k' },
                    { id: 'photo' as const, label: 'Fotocromático', extra: '+$140k' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setLensTreatment(t.id)}
                      className={`p-2 rounded-md border text-center cursor-pointer ${
                        lensTreatment === t.id
                          ? 'bg-light-secondary-container border-light-primary text-light-on-secondary-container'
                          : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      <div className="font-label text-label-sm">{t.label}</div>
                      <div className="font-body text-body-sm opacity-80">{t.extra}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between">
                <span className="font-title text-title-md text-light-on-surface">Total estimado</span>
                <span className="font-mono text-title-lg tabular-nums text-light-primary">
                  {formatCop(totalCop)}
                </span>
              </div>
            </div>

            {quoteConfirmed ? (
              <div className="rounded-lg bg-success-container text-on-success-container border border-success p-3.5 flex items-center gap-2.5">
                <span className="material-symbols-outlined text-title-md">check_circle</span>
                <span className="font-body text-body-sm">
                  ¡Reserva guardada! Tu ficha estética y óptica está lista para atención en óptica.
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setQuoteConfirmed(true)}
                className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Confirmar cotización y reservar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
