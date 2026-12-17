import { FormEvent, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import { compressPhoto } from '../../lib/photo';
import { DismissibleAlert } from '../DismissibleAlert';
import {
  ConsultationState,
  INITIAL_STATE,
  parsePhotoAnalysis,
  StepId,
} from '../../data/matchglasses';

type AuthMode = 'signin' | 'signup';

interface ConsultationRecord {
  id: string;
  usuario_id: string;
  estado: unknown;
  paso_actual: string | null;
  foto_url: string | null;
  analisis_facial: unknown;
  formula: unknown;
  selected_frame_id: string | null;
  created_at: string;
  updated_at: string;
}

interface StoredConsultation {
  title: string;
  snapshot: ConsultationState;
}

interface AccountScreenProps {
  consultationState: ConsultationState;
  onBack: () => void;
  onContinue: (state: ConsultationState) => void;
}

const STEPS: { id: StepId; label: string }[] = [
  { id: 'step1', label: '1. Tipo y línea estética' },
  { id: 'step2', label: '2. Método de análisis' },
  { id: 'step2a', label: '2. Cámara' },
  { id: 'step2b', label: '2. Galería' },
  { id: 'step2c', label: '2. Rasgos' },
  { id: 'step3', label: '3. Diagnóstico estético' },
  { id: 'step4', label: '4. Fórmula óptica' },
  { id: 'step5', label: '5. Recomendaciones' },
  { id: 'step6', label: '6. Prueba en foto AR' },
];

const CONSULTATION_FIELDS =
  'id, usuario_id, estado, paso_actual, foto_url, analisis_facial, formula, selected_frame_id, created_at, updated_at';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStepId(value: unknown): value is StepId {
  return STEPS.some((step) => step.id === value);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function getStoredConsultation(record: ConsultationRecord): StoredConsultation {
  const data = isObject(record.estado) ? record.estado : {};
  const rawSnapshot = isObject(data.snapshot) ? data.snapshot : {};
  const snapshot = rawSnapshot as Partial<ConsultationState>;
  const rawStep = isStepId(snapshot.currentStep)
    ? snapshot.currentStep
    : isStepId(record.paso_actual)
      ? record.paso_actual
      : INITIAL_STATE.currentStep;

  return {
    title:
      typeof data.title === 'string' && data.title.trim()
        ? data.title
        : 'Consulta sin título',
    snapshot: {
      ...INITIAL_STATE,
      ...snapshot,
      consultationId: record.id,
      photoAnalysis:
        parsePhotoAnalysis(record.analisis_facial) ??
        parsePhotoAnalysis(snapshot.photoAnalysis),
      currentStep: rawStep,
      photoDataUrl: null,
      photoSource: record.foto_url ? 'gallery' : snapshot.photoSource ?? INITIAL_STATE.photoSource,
      photoValidation: {
        ...INITIAL_STATE.photoValidation,
        ...(isObject(snapshot.photoValidation) ? snapshot.photoValidation : {}),
      },
      traits: {
        ...INITIAL_STATE.traits,
        ...(isObject(snapshot.traits) ? snapshot.traits : {}),
      },
      rx: {
        ...INITIAL_STATE.rx,
        ...(isObject(snapshot.rx) ? snapshot.rx : {}),
      },
      tryOn: {
        ...INITIAL_STATE.tryOn,
        ...(isObject(snapshot.tryOn) ? snapshot.tryOn : {}),
      },
    },
  };
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.';
}

export function AccountScreen({
  consultationState,
  onBack,
  onContinue,
}: AccountScreenProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [records, setRecords] = useState<ConsultationRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ConsultationRecord | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formStep, setFormStep] = useState<StepId>(consultationState.currentStep);
  const [photoStorageConsent, setPhotoStorageConsent] = useState(false);

  useEffect(() => {
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setErrorMessage('');
    });

    void (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error) setErrorMessage(error.message);
        setSession(data.session);
        setAuthLoading(false);
      } catch (error: unknown) {
        if (!active) return;
        setErrorMessage(getErrorMessage(error));
        setAuthLoading(false);
      }
    })();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setRecords([]);
      setRecordsLoading(false);
      return;
    }

    let active = true;
    setRecordsLoading(true);
    setErrorMessage('');

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('consultas')
          .select(CONSULTATION_FIELDS)
          .or(`usuario_id.eq.${session.user.id},optometra_id.eq.${session.user.id}`)
          .order('updated_at', { ascending: false });
        if (!active) return;
        if (error) {
          setErrorMessage(error.message);
          setRecords([]);
        } else {
          setRecords((data ?? []) as ConsultationRecord[]);
        }
        setRecordsLoading(false);
      } catch (error: unknown) {
        if (!active) return;
        setErrorMessage(getErrorMessage(error));
        setRecordsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [session?.user.id, refreshKey]);

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setErrorMessage('');
    setNotice('');

    try {
      if (authMode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          setNotice('Revisa tu correo para confirmar la cuenta y luego inicia sesión.');
          setAuthMode('signin');
        } else {
          setNotice('Tu cuenta está lista.');
        }
      }
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setErrorMessage('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setNotice('Sesión cerrada.');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const openNewForm = () => {
    setEditingRecord(null);
    setFormTitle(`Consulta ${records.length + 1}`);
    setFormStep(consultationState.currentStep);
    setPhotoStorageConsent(false);
    setErrorMessage('');
    setFormOpen(true);
  };

  const openEditForm = (record: ConsultationRecord) => {
    const stored = getStoredConsultation(record);
    setEditingRecord(record);
    setFormTitle(stored.title);
    setFormStep(stored.snapshot.currentStep);
    setPhotoStorageConsent(false);
    setErrorMessage('');
    setFormOpen(true);
  };

  const handleContinue = async (record: ConsultationRecord) => {
    setErrorMessage('');
    const stored = getStoredConsultation(record);
    try {
      if (record.foto_url) {
        const { data, error } = await supabase.storage
          .from('consultation-photos')
          .createSignedUrl(record.foto_url, 3600);
        if (error) throw error;
        stored.snapshot.photoDataUrl = data.signedUrl;
      }
      onContinue(stored.snapshot);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    }
  };

  const handleSaveConsultation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session) return;

    const sourceState = editingRecord
      ? getStoredConsultation(editingRecord).snapshot
      : consultationState;
    if (
      sourceState.photoSource !== 'default' &&
      sourceState.photoDataUrl?.startsWith('data:image/') &&
      !photoStorageConsent
    ) {
      setErrorMessage('Confirma que autorizas guardar la foto en el almacenamiento privado de Supabase.');
      return;
    }

    setBusy(true);
    setErrorMessage('');
    const snapshot: ConsultationState = {
      ...sourceState,
      consultationId: editingRecord?.id ?? sourceState.consultationId,
      currentStep: formStep,
      photoDataUrl: null,
    };
    const estado = { title: formTitle.trim(), snapshot };

    try {
      let consultationId = editingRecord?.id;
      if (editingRecord) {
        const { data, error } = await supabase
          .from('consultas')
          .update({
            estado,
            paso_actual: formStep,
            formula: snapshot.rx,
            analisis_facial: snapshot.photoAnalysis ?? {},
            selected_frame_id: isUuid(snapshot.selectedFrameId) ? snapshot.selectedFrameId : null,
          })
          .eq('id', editingRecord.id)
          .eq('usuario_id', session.user.id)
          .select('id')
          .maybeSingle();
        if (error) throw error;
        if (!data) throw new Error('No se encontró la consulta para actualizar.');
      } else {
        const { data, error } = await supabase
          .from('consultas')
          .insert({
            usuario_id: session.user.id,
            estado,
            paso_actual: formStep,
            foto_url: null,
            formula: snapshot.rx,
            analisis_facial: snapshot.photoAnalysis ?? {},
            selected_frame_id: isUuid(snapshot.selectedFrameId) ? snapshot.selectedFrameId : null,
          })
          .select('id')
          .single();
        if (error) throw error;
        consultationId = data.id;
      }

      if (
        consultationId &&
        sourceState.photoSource !== 'default' &&
        sourceState.photoDataUrl?.startsWith('data:image/')
      ) {
        const photo = await compressPhoto(sourceState.photoDataUrl);
        const path = `${session.user.id}/${consultationId}/${crypto.randomUUID()}.jpg`;
        const { error: uploadError } = await supabase.storage
          .from('consultation-photos')
          .upload(path, photo, { contentType: 'image/jpeg', upsert: true });
        if (uploadError) throw uploadError;

        const { error: photoUpdateError } = await supabase
          .from('consultas')
          .update({ foto_url: path })
          .eq('id', consultationId)
          .eq('usuario_id', session.user.id);
        if (photoUpdateError) throw photoUpdateError;
      }

      setFormOpen(false);
      setEditingRecord(null);
      setRefreshKey((key) => key + 1);
      setNotice(editingRecord ? 'Consulta actualizada.' : 'Consulta guardada.');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (record: ConsultationRecord) => {
    const title = getStoredConsultation(record).title;
    if (!window.confirm(`¿Eliminar «${title}»? Esta acción no se puede deshacer.`)) return;

    setBusy(true);
    setErrorMessage('');
    try {
      const { data, error } = await supabase
        .from('consultas')
        .delete()
        .eq('id', record.id)
        .eq('usuario_id', record.usuario_id)
        .select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('No se encontró la consulta para eliminar.');
      setRecords((current) => current.filter((item) => item.id !== record.id));
      if (record.foto_url) {
        const { error: photoError } = await supabase.storage
          .from('consultation-photos')
          .remove([record.foto_url]);
        if (photoError) {
          throw new Error(`Consulta eliminada, pero no se pudo borrar su foto: ${photoError.message}`);
        }
      }
      setNotice('Consulta eliminada.');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col bg-light-surface text-light-on-surface">
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver a la asesoría"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-title text-title-sm text-light-on-surface">Mi cuenta</span>
          <span className="font-label text-label-sm text-light-primary">MatchGlasses</span>
        </div>
        <div className="w-10" />
      </header>

      <main className="flex-1 px-page-margin py-6 flex flex-col gap-5">
        {!session ? (
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                glasses
              </span>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
                {authMode === 'signin' ? 'Qué bueno verte' : 'Crea tu cuenta'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {authMode === 'signin'
                  ? 'Accede para guardar y continuar tus asesorías.'
                  : 'Regístrate para guardar tus consultas de MatchGlasses.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container">
              {(['signin', 'signup'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setAuthMode(mode);
                    setErrorMessage('');
                    setNotice('');
                  }}
                  className={`py-2 rounded-full font-label text-label-md transition-colors cursor-pointer ${
                    authMode === mode
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-lowest'
                  }`}
                >
                  {mode === 'signin' ? 'Iniciar sesión' : 'Registrarse'}
                </button>
              ))}
            </div>

            <form onSubmit={handleAuth} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">Correo electrónico</span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">Contraseña</span>
                <input
                  type="password"
                  autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                  minLength={6}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <button
                type="submit"
                disabled={busy || authLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span className="font-label text-label-lg">
                  {busy ? 'Un momento…' : authMode === 'signin' ? 'Iniciar sesión' : 'Crear cuenta'}
                </span>
              </button>
            </form>

            {authLoading && (
              <p className="font-body text-body-sm text-light-on-surface-variant" role="status">
                Comprobando sesión…
              </p>
            )}
          </section>
        ) : (
          <>
            <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-label text-label-sm text-light-on-surface-variant">Sesión iniciada</p>
                <p className="font-title text-title-sm text-light-on-surface truncate">
                  {session.user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={busy}
                className="shrink-0 px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-60 transition-colors cursor-pointer"
              >
                Cerrar sesión
              </button>
            </section>

            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
                    Mis consultas
                  </h1>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Tus asesorías guardadas en tu cuenta.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewForm}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">add</span>
                  <span className="font-label text-label-sm">Nueva</span>
                </button>
              </div>

              {recordsLoading ? (
                <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-5 text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant" role="status">
                    Cargando tus consultas…
                  </p>
                </div>
              ) : records.length === 0 ? (
                <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col items-center gap-2 text-center">
                  <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                    inventory_2
                  </span>
                  <p className="font-title text-title-sm text-light-on-surface">Aún no tienes consultas guardadas</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Guarda esta asesoría para volver a ella cuando quieras.
                  </p>
                  <button
                    type="button"
                    onClick={openNewForm}
                    className="mt-1 px-4 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm transition-colors cursor-pointer"
                  >
                    Guardar asesoría actual
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {records.map((record) => {
                    const stored = getStoredConsultation(record);
                    const stepLabel =
                      STEPS.find((step) => step.id === stored.snapshot.currentStep)?.label ??
                      'Asesoría en curso';
                    return (
                      <article
                        key={record.id}
                        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h2 className="font-title text-title-md text-light-on-surface truncate">
                              {stored.title}
                            </h2>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              {stepLabel} · Actualizada{' '}
                              {new Date(record.updated_at).toLocaleDateString('es')}
                            </p>
                          </div>
                          <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                            glasses
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void handleContinue(record)}
                            className="px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm transition-colors cursor-pointer"
                          >
                            Continuar
                          </button>
                          {record.usuario_id === session.user.id && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditForm(record)}
                                disabled={busy}
                                className="px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-60 transition-colors cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(record)}
                                disabled={busy}
                                className="px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-error hover:bg-light-error-container disabled:opacity-60 transition-colors cursor-pointer"
                              >
                                Eliminar
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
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
      </main>

      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) setFormOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="consultation-form-title"
            className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-light-surface p-5 flex flex-col gap-4 border border-light-outline-variant"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="consultation-form-title" className="font-headline text-headline-md text-light-on-surface">
                  {editingRecord ? 'Editar consulta' : 'Guardar consulta'}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Define un nombre y el paso desde el que continuar.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar formulario"
                disabled={busy}
                onClick={() => setFormOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveConsultation} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">Nombre de la consulta</span>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={formTitle}
                  onChange={(event) => setFormTitle(event.target.value)}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">Paso de la asesoría</span>
                <select
                  value={formStep}
                  onChange={(event) => {
                    if (isStepId(event.target.value)) setFormStep(event.target.value);
                  }}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                >
                  {STEPS.map((step) => (
                    <option key={step.id} value={step.id}>{step.label}</option>
                  ))}
                </select>
              </label>
              {!editingRecord &&
                consultationState.photoSource !== 'default' &&
                consultationState.photoDataUrl?.startsWith('data:image/') && (
                  <label className="flex items-start gap-2 rounded-md bg-light-surface-container-low p-3">
                    <input
                      type="checkbox"
                      checked={photoStorageConsent}
                      onChange={(event) => setPhotoStorageConsent(event.target.checked)}
                      className="mt-1 accent-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Autorizo guardar esta foto de forma privada en Supabase para poder reanudar la consulta.
                    </span>
                  </label>
                )}
              {errorMessage && (
                <DismissibleAlert onDismiss={() => setErrorMessage('')}>
                  {errorMessage}
                </DismissibleAlert>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setFormOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-60 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-md transition-colors cursor-pointer"
                >
                  {busy ? 'Guardando…' : 'Guardar'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
