import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { ConsultationState } from '../data/matchglasses';
import { supabase } from '../lib/supabase';
import { DismissibleAlert } from './DismissibleAlert';
import { SmartImage } from './SmartImage';

interface AgentRecommendation {
  frame_id: string;
  nombre: string;
  referencia: string;
  imagen_url: string | null;
  imagen_referencia_url: string | null;
  linea: string;
  estilo: string;
  material: string;
  color: string;
  forma_montura: string;
  precio: number;
  distribuidor: { nombre_comercial: string; ciudad?: string | null } | null;
  aesthetic_score: number;
  functional_score: number;
  motivo_recomendacion: string;
}

interface AgentResult {
  analisis_facial: Record<string, unknown>;
  recomendaciones: AgentRecommendation[];
  traza: unknown[];
}

interface AgentRecommendationsPanelProps {
  state: ConsultationState;
  session: Session | null;
  onOpenAccount: () => void;
  onGoToDiagnosis: () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseResult(value: unknown): AgentResult {
  if (!isRecord(value) || !isRecord(value.analisis_facial) || !Array.isArray(value.recomendaciones)) {
    throw new Error('El agente devolvió una respuesta incompleta.');
  }

  const recomendaciones = value.recomendaciones.map((item): AgentRecommendation => {
    if (
      !isRecord(item) ||
      typeof item.frame_id !== 'string' ||
      typeof item.nombre !== 'string' ||
      typeof item.referencia !== 'string' ||
      typeof item.motivo_recomendacion !== 'string' ||
      typeof item.aesthetic_score !== 'number' ||
      typeof item.functional_score !== 'number'
    ) {
      throw new Error('Una recomendación del agente tiene un formato no válido.');
    }

    const distribuidor = isRecord(item.distribuidor)
      ? {
          nombre_comercial:
            typeof item.distribuidor.nombre_comercial === 'string'
              ? item.distribuidor.nombre_comercial
              : 'Distribuidor',
          ciudad: typeof item.distribuidor.ciudad === 'string' ? item.distribuidor.ciudad : null,
        }
      : null;

    return {
      frame_id: item.frame_id,
      nombre: item.nombre,
      referencia: item.referencia,
      imagen_url: typeof item.imagen_url === 'string' ? item.imagen_url : null,
      imagen_referencia_url:
        typeof item.imagen_referencia_url === 'string' ? item.imagen_referencia_url : null,
      linea: typeof item.linea === 'string' ? item.linea : '',
      estilo: typeof item.estilo === 'string' ? item.estilo : '',
      material: typeof item.material === 'string' ? item.material : '',
      color: typeof item.color === 'string' ? item.color : '',
      forma_montura: typeof item.forma_montura === 'string' ? item.forma_montura : '',
      precio: typeof item.precio === 'number' ? item.precio : 0,
      distribuidor,
      aesthetic_score: item.aesthetic_score,
      functional_score: item.functional_score,
      motivo_recomendacion: item.motivo_recomendacion,
    };
  });

  return {
    analisis_facial: value.analisis_facial,
    recomendaciones,
    traza: Array.isArray(value.traza) ? value.traza : [],
  };
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.';
}

function mapType(value: ConsultationState['tipo']): string {
  return value === 'formula' ? 'oftalmica' : value;
}

function mapLine(value: ConsultationState['linea']): string {
  return value === 'unisex' ? 'neutra' : value;
}

export function AgentRecommendationsPanel({
  state,
  session,
  onOpenAccount,
  onGoToDiagnosis,
}: AgentRecommendationsPanelProps) {
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [result, setResult] = useState<AgentResult | null>(null);
  const [recommendationsSaved, setRecommendationsSaved] = useState(false);
  const [selectedFrameSaved, setSelectedFrameSaved] = useState<string | null>(null);
  const [activeConsultationId, setActiveConsultationId] = useState(state.consultationId);

  useEffect(() => {
    setActiveConsultationId(state.consultationId);
  }, [state.consultationId]);

  const getConsultation = async () => {
    if (!session) throw new Error('Inicia sesión para usar el agente.');
    const consultationId = state.consultationId;
    if (!consultationId) throw new Error('Analiza la foto en el paso de diagnóstico antes de continuar.');
    const { data, error } = await supabase
      .from('consultas')
      .select('id')
      .eq('id', consultationId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('No tienes acceso a esta consulta.');
    const snapshot = { ...state, consultationId, photoDataUrl: null };
    const { error: updateError } = await supabase
      .from('consultas')
      .update({
        estado: { title: 'Consulta MatchGlasses', snapshot },
        paso_actual: 'step5',
        tipo_gafa: mapType(state.tipo),
        filtro_linea: mapLine(state.linea),
        formula: state.rx,
        analisis_facial: state.photoAnalysis,
      })
      .eq('id', consultationId);
    if (updateError) throw updateError;
    setActiveConsultationId(consultationId);
    return consultationId;
  };

  const handleAnalyze = async () => {
    if (!session) {
      onOpenAccount();
      return;
    }
    if (!state.photoAnalysis) {
      setErrorMessage('Analiza la foto con tu consentimiento en el paso de diagnóstico.');
      return;
    }

    setBusy(true);
    setErrorMessage('');
    setNotice('');
    setResult(null);
    setRecommendationsSaved(false);
    setSelectedFrameSaved(null);
    try {
      const consultaId = await getConsultation();
      const { data, error } = await supabase.functions.invoke('agente', {
        body: { accion: 'recomendar', consulta_id: consultaId },
      });
      if (error) throw error;
      const parsed = parseResult(data);
      setResult(parsed);
      if (parsed.recomendaciones.length === 0) {
        setNotice('No hay monturas disponibles que coincidan con esta consulta.');
      }
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveRecommendations = async () => {
    if (!result || !activeConsultationId) return;
    setBusy(true);
    setErrorMessage('');
    setNotice('');
    try {
      const { error } = await supabase.functions.invoke('agente', {
        body: {
          accion: 'guardar_recomendaciones',
          consulta_id: activeConsultationId,
          confirmar: true,
          recomendaciones: result.recomendaciones,
        },
      });
      if (error) throw error;
      setRecommendationsSaved(true);
      setNotice('Recomendaciones guardadas en tu consulta.');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveChoice = async (frameId: string) => {
    if (!activeConsultationId) return;
    setBusy(true);
    setErrorMessage('');
    setNotice('');
    try {
      const { error } = await supabase.functions.invoke('agente', {
        body: {
          accion: 'guardar_eleccion_final',
          consulta_id: activeConsultationId,
          frame_id: frameId,
          confirmar: true,
        },
      });
      if (error) throw error;
      setSelectedFrameSaved(frameId);
      setNotice('Elección final guardada en la consulta.');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
      <div>
        <h2 className="font-title text-title-md text-light-on-surface">Asesoría con IA · Top 3 real</h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Usa el análisis confirmado de tu foto y compara tus rasgos y fórmula con el catálogo disponible.
        </p>
      </div>

      {!session ? (
        <div className="flex flex-col gap-2">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Inicia sesión para guardar la consulta y usar el agente. Puedes continuar como invitado con el catálogo de demostración.
          </p>
          <button
            type="button"
            onClick={onOpenAccount}
            className="self-start px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
          >
            Iniciar sesión o registrarse
          </button>
        </div>
      ) : !state.photoAnalysis ? (
        <div className="flex flex-col gap-2">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Primero analiza la foto y confirma su uso en el paso de diagnóstico.
          </p>
          <button
            type="button"
            onClick={onGoToDiagnosis}
            className="self-start px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
          >
            Volver al diagnóstico
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void handleAnalyze()}
          disabled={busy}
          className="self-start px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
        >
          {busy ? 'Consultando catálogo…' : 'Consultar catálogo real'}
        </button>
      )}

      {errorMessage && (
        <DismissibleAlert onDismiss={() => setErrorMessage('')}>
          {errorMessage}
        </DismissibleAlert>
      )}
      {notice && !errorMessage && (
        <p className="rounded-md bg-success-container px-3 py-2.5 font-body text-body-sm text-on-success-container" role="status">
          {notice}
        </p>
      )}

      {result && (
        <div className="flex flex-col gap-3">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Rasgos observados: rostro {String(result.analisis_facial.forma_rostro ?? 'indeterminado')}, ojos{' '}
            {String(result.analisis_facial.color_ojos ?? 'indeterminado')}, colorimetría{' '}
            {String(result.analisis_facial.colorimetria ?? 'indeterminada')}.
          </p>
          {result.recomendaciones.map((recommendation, index) => (
            <article key={recommendation.frame_id} className="rounded-lg border border-light-outline-variant p-3 flex gap-3">
              <SmartImage
                src={recommendation.imagen_url || recommendation.imagen_referencia_url || ''}
                alt={recommendation.nombre}
                fallbackIcon="eyeglasses"
                className="w-20 h-16 rounded-md object-cover shrink-0 border border-light-outline-variant"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <h3 className="font-title text-title-sm text-light-on-surface">
                  {index + 1}. {recommendation.nombre}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {recommendation.material} · {recommendation.color} · {recommendation.forma_montura}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {recommendation.motivo_recomendacion}
                </p>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  {recommendation.distribuidor?.nombre_comercial ?? 'Distribuidor'} ·{' '}
                  {new Intl.NumberFormat('es-CO', {
                    style: 'currency',
                    currency: 'COP',
                    maximumFractionDigits: 0,
                  }).format(recommendation.precio)}
                </p>
                <button
                  type="button"
                  onClick={() => void handleSaveChoice(recommendation.frame_id)}
                  disabled={busy || !recommendationsSaved || selectedFrameSaved === recommendation.frame_id}
                  className="self-start mt-1 px-3 py-1.5 rounded-full border border-light-primary text-light-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
                >
                  {selectedFrameSaved === recommendation.frame_id
                    ? 'Elección guardada'
                    : recommendationsSaved
                      ? 'Confirmar elección final'
                      : 'Guarda primero el Top 3'}
                </button>
              </div>
            </article>
          ))}
          {result.recomendaciones.length > 0 && (
            <button
              type="button"
              onClick={() => void handleSaveRecommendations()}
              disabled={busy || recommendationsSaved}
              className="self-start px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
            >
              {recommendationsSaved ? 'Recomendaciones guardadas' : 'Confirmar y guardar recomendaciones'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
