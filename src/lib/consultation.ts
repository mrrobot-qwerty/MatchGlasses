import type { Session } from '@supabase/supabase-js';
import type { ConsultationState } from '../data/matchglasses';
import { compressPhoto } from './photo';
import { supabase } from './supabase';

function mapType(value: ConsultationState['tipo']): string {
  return value === 'formula' ? 'oftalmica' : value;
}

function mapLine(value: ConsultationState['linea']): string {
  return value === 'unisex' ? 'neutra' : value;
}

export async function persistConsultationPhoto(
  state: ConsultationState,
  session: Session,
): Promise<string> {
  let consultationId = state.consultationId;
  let photoPath: string | null = null;

  if (consultationId) {
    const { data, error } = await supabase
      .from('consultas')
      .select('id,foto_url')
      .eq('id', consultationId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('No tienes acceso a esta consulta.');
    photoPath = data.foto_url;
  } else {
    const { data, error } = await supabase
      .from('consultas')
      .insert({
        usuario_id: session.user.id,
        estado: {
          title: 'Consulta MatchGlasses',
          snapshot: { ...state, consultationId: null, photoDataUrl: null },
        },
        paso_actual: 'step3',
        tipo_gafa: mapType(state.tipo),
        filtro_linea: mapLine(state.linea),
        formula: state.rx,
        analisis_facial: {},
      })
      .select('id,foto_url')
      .single();
    if (error) throw error;
    consultationId = data.id;
    photoPath = data.foto_url;
  }

  if (!consultationId) throw new Error('No se pudo identificar la consulta.');

  if (state.photoSource !== 'default' && state.photoDataUrl?.startsWith('data:image/')) {
    const photo = await compressPhoto(state.photoDataUrl);
    const path = `${session.user.id}/${consultationId}/${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage
      .from('consultation-photos')
      .upload(path, photo, { contentType: 'image/jpeg', upsert: true });
    if (error) throw error;
    photoPath = path;
  }

  if (!photoPath) {
    throw new Error('Selecciona una foto real con cámara o galería antes del análisis.');
  }

  const snapshot = { ...state, consultationId, photoDataUrl: null };
  const { error } = await supabase
    .from('consultas')
    .update({
      estado: { title: 'Consulta MatchGlasses', snapshot },
      paso_actual: 'step3',
      tipo_gafa: mapType(state.tipo),
      filtro_linea: mapLine(state.linea),
      formula: state.rx,
      analisis_facial: state.photoAnalysis ?? {},
      foto_url: photoPath,
    })
    .eq('id', consultationId);
  if (error) throw error;

  return consultationId;
}
