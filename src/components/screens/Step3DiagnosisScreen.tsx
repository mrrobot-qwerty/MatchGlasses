import React, { useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  getDiagnosisDetails,
  parsePhotoAnalysis,
  STITCH_ASSETS,
} from '../../data/matchglasses';
import type { Colorimetry, ConsultationState, FaceShape, PhotoAnalysis } from '../../data/matchglasses';
import { persistConsultationPhoto } from '../../lib/consultation';
import { supabase } from '../../lib/supabase';
import { DismissibleAlert } from '../DismissibleAlert';
import { SmartImage } from '../SmartImage';

interface Step3DiagnosisProps {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onBackToMethod: () => void;
  onNext: () => void;
  session: Session | null;
  onOpenAccount: () => void;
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

function isFaceShape(value: string): value is FaceShape {
  return FACE_OPTIONS.some((option) => option.id === value);
}

function isColorimetry(value: string): value is Colorimetry {
  return COLOR_OPTIONS.some((option) => option.id === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

interface AnalysisErrorDetails {
  message: string;
  debug?: unknown;
}

async function getAnalysisErrorDetails(error: unknown): Promise<AnalysisErrorDetails> {
  if (isRecord(error) && error.context instanceof Response) {
    try {
      const body: unknown = await error.context.clone().json();
      if (isRecord(body) && typeof body.error === 'string') {
        return { message: body.error, debug: body.debug };
      }
    } catch {
      // Fall back to the error message when the function response is not JSON.
    }
  }
  return {
    message: error instanceof Error ? error.message : 'No se pudo analizar la foto.',
  };
}

export const Step3DiagnosisScreen: React.FC<Step3DiagnosisProps> = ({
  state,
  onChange,
  onBackToMethod,
  onNext,
  session,
  onOpenAccount,
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [debugDetails, setDebugDetails] = useState<unknown>(null);
  const diagnosis = getDiagnosisDetails(state);
  const portraitUrl = state.photoDataUrl || STITCH_ASSETS.portrait;

  const handlePhotoAnalysis = async () => {
    if (!session) {
      onOpenAccount();
      return;
    }
    if (!consent) {
      setErrorMessage('Confirma el consentimiento antes de enviar la foto para análisis.');
      return;
    }

    setBusy(true);
    setErrorMessage('');
    setNotice('');
    setDebugDetails(null);
    let stage = 'preparar_foto_privada';
    try {
      const consultaId = await persistConsultationPhoto(state, session);
      stage = 'invocar_funcion';
      const { data, error } = await supabase.functions.invoke('agente', {
        body: {
          accion: 'analizar_foto',
          consulta_id: consultaId,
          consentimiento_foto: true,
          debug: import.meta.env.DEV,
        },
      });
      if (error) throw error;
      stage = 'validar_respuesta';
      if (import.meta.env.DEV) {
        setDebugDetails(
          isRecord(data) && data.debug
            ? data.debug
            : {
              stage: 'respuesta_recibida',
              note: 'Depuración del servidor no habilitada para esta cuenta o este proyecto.',
            },
        );
      }
      const analysis = parsePhotoAnalysis(data?.analisis_facial);
      if (!analysis) throw new Error('El agente devolvió un análisis facial no válido.');
      onChange((previous) => ({
        ...previous,
        consultationId: consultaId,
        photoAnalysis: analysis,
        traits: {
          ...previous.traits,
          rostro: isFaceShape(analysis.forma_rostro)
            ? analysis.forma_rostro
            : previous.traits.rostro,
          colorimetria: isColorimetry(analysis.colorimetria)
            ? analysis.colorimetria
            : previous.traits.colorimetria,
          cabelloConfirmed: analysis.corte_cabello,
        },
      }));
      setNotice('Análisis guardado en tu consulta privada.');
    } catch (error: unknown) {
      const details = await getAnalysisErrorDetails(error);
      setErrorMessage(details.message);
      if (import.meta.env.DEV) {
        setDebugDetails(
          details.debug ?? {
            stage,
            error: details.message,
            note: 'No se recibió diagnóstico del servidor para este error.',
          },
        );
      }
    } finally {
      setBusy(false);
    }
  };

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
            alt={state.photoSource === 'default' ? 'Imagen de referencia' : 'Foto para análisis estético'}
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
                {state.photoAnalysis?.forma_rostro === 'indeterminado'
                  ? 'No se pudo determinar la forma del rostro con esta foto.'
                  : diagnosis.rostroText}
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
                {state.photoAnalysis?.colorimetria === 'indeterminada'
                  ? 'No se pudo determinar la colorimetría con esta foto.'
                  : diagnosis.colorimetriaText}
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

        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
          <div>
            <h2 className="font-title text-title-sm text-light-on-surface">Análisis de tu foto</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {state.photoAnalysis
                ? `IA: rostro ${state.photoAnalysis.forma_rostro}, ojos ${state.photoAnalysis.color_ojos}, colorimetría ${state.photoAnalysis.colorimetria}.`
                : 'El diagnóstico mostrado es preliminar. Con tu permiso, la IA analizará la foto para observar rostro, ojos y colorimetría.'}
            </p>
          </div>
          {session ? (
            state.photoSource === 'default' ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Captura o selecciona una foto real para analizarla.
              </p>
            ) : (
              <>
                <label className="flex items-start gap-2 rounded-md bg-light-surface-container-low p-3">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-1 accent-light-primary"
                  />
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Autorizo guardar esta foto de forma privada en Supabase, enviarla a Gemini para analizar rasgos visuales y guardar el resultado en mi consulta.
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => void handlePhotoAnalysis()}
                  disabled={busy || !consent}
                  className="self-start px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
                >
                  {busy ? 'Analizando…' : state.photoAnalysis ? 'Volver a analizar foto' : 'Analizar foto'}
                </button>
              </>
            )
          ) : (
            <button
              type="button"
              onClick={onOpenAccount}
              className="self-start px-4 py-2 rounded-full border border-light-primary text-light-primary font-label text-label-sm cursor-pointer"
            >
              Iniciar sesión para analizar
            </button>
          )}
          {errorMessage && (
            <DismissibleAlert onDismiss={() => setErrorMessage('')}>
              {errorMessage}
            </DismissibleAlert>
          )}
          {notice && (
            <p className="rounded-md bg-success-container px-3 py-2.5 font-body text-body-sm text-on-success-container" role="status">
              {notice}
            </p>
          )}
          {import.meta.env.DEV && debugDetails !== null && (
            <details className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-3">
              <summary className="font-label text-label-sm text-light-on-surface cursor-pointer">
                Diagnóstico técnico (solo desarrollo)
              </summary>
              <p className="mt-2 font-body text-body-sm text-light-on-surface-variant">
                Salida estructurada y estado de validación; no incluye razonamiento interno del modelo.
              </p>
              <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded bg-light-surface-container-lowest p-2 font-mono text-xs text-light-on-surface">
                {typeof debugDetails === 'string'
                  ? debugDetails
                  : JSON.stringify(debugDetails, null, 2)}
              </pre>
            </details>
          )}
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
