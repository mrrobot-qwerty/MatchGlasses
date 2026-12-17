import { useEffect, useState } from 'react';
import { DesktopDossier } from './components/DesktopDossier';
import { MenuDrawer } from './components/MenuDrawer';
import { Step1StyleScreen } from './components/screens/Step1StyleScreen';
import { Step2ACameraScreen } from './components/screens/Step2ACameraScreen';
import { Step2BGalleryScreen } from './components/screens/Step2BGalleryScreen';
import { Step2CTraitsScreen } from './components/screens/Step2CTraitsScreen';
import { Step2MethodScreen } from './components/screens/Step2MethodScreen';
import { Step3DiagnosisScreen } from './components/screens/Step3DiagnosisScreen';
import { Step4FormulaScreen } from './components/screens/Step4FormulaScreen';
import { Step5ResultsScreen } from './components/screens/Step5ResultsScreen';
import { Step6TryOnScreen } from './components/screens/Step6TryOnScreen';
import {
  ConsultationState,
  INITIAL_STATE,
  parsePhotoAnalysis,
  StepId,
} from './data/matchglasses';
import { AccountScreen } from './components/screens/AccountScreen';
import { DismissibleAlert } from './components/DismissibleAlert';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';

const STORAGE_KEY = 'matchglasses_consultation_v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStepId(value: unknown): value is StepId {
  return [
    'step1',
    'step2',
    'step2a',
    'step2b',
    'step2c',
    'step3',
    'step4',
    'step5',
    'step6',
  ].includes(String(value));
}

export default function App() {
  const [state, setState] = useState<ConsultationState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_STATE, ...parsed };
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_STATE;
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [resumeError, setResumeError] = useState('');

  useEffect(() => {
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'SIGNED_IN') setAccountOpen(false);
      if (event === 'SIGNED_OUT') setState(INITIAL_STATE);
    });

    void (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error) throw error;
        setSession(data.session);
        setAuthReady(true);
      } catch (error: unknown) {
        if (!active) return;
        setResumeError(error instanceof Error ? error.message : 'No se pudo comprobar la sesión.');
        setAuthReady(true);
      }
    })();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authReady || !session) return;
    let active = true;

    void (async () => {
      try {
        const { data: record, error } = await supabase
          .from('consultas')
          .select('id, estado, paso_actual, foto_url, analisis_facial')
          .or(`usuario_id.eq.${session.user.id},optometra_id.eq.${session.user.id}`)
          .neq('paso_actual', 'step6')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        if (!record || !active) return;

        const storedState =
          isRecord(record.estado) && isRecord(record.estado.snapshot)
            ? record.estado.snapshot
            : {};
        const nextState: ConsultationState = {
          ...INITIAL_STATE,
          ...storedState,
          consultationId: record.id,
          photoAnalysis: parsePhotoAnalysis(record.analisis_facial) ??
            parsePhotoAnalysis(storedState.photoAnalysis),
          currentStep: isStepId(record.paso_actual) ? record.paso_actual : INITIAL_STATE.currentStep,
          photoDataUrl: null,
        };

        if (record.foto_url) {
          const { data, error: photoError } = await supabase.storage
            .from('consultation-photos')
            .createSignedUrl(record.foto_url, 3600);
          if (photoError) throw photoError;
          nextState.photoDataUrl = data.signedUrl;
          nextState.photoSource = 'gallery';
        }

        if (active) {
          setState(nextState);
          setResumeError('');
        }
      } catch (error: unknown) {
        if (active) {
          setResumeError(
            error instanceof Error ? error.message : 'No se pudo reanudar la consulta guardada.',
          );
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authReady, session?.user.id]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., large photoDataUrl)
    }
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.currentStep]);

  const goTo = (step: StepId) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  };

  if (accountOpen) {
    return (
      <AccountScreen
        consultationState={state}
        onBack={() => setAccountOpen(false)}
        onContinue={(consultationState) => {
          setState(consultationState);
          setAccountOpen(false);
        }}
      />
    );
  }

  const isDarkScreen = state.currentStep === 'step2a';

  const renderScreen = () => {
    switch (state.currentStep) {
      case 'step1':
        return (
          <Step1StyleScreen
            state={state}
            onChange={setState}
            onNext={() => goTo('step2')}
            onOpenMenu={() => setMenuOpen(true)}
          />
        );
      case 'step2':
        return (
          <Step2MethodScreen
            state={state}
            onSelectMethod={(method, nextStep) =>
              setState((prev) => ({ ...prev, metodo: method, currentStep: nextStep }))
            }
            onBack={() => goTo('step1')}
          />
        );
      case 'step2a':
        return (
          <Step2ACameraScreen
            state={state}
            onChange={setState}
            onBack={() => goTo('step2')}
            onGoGallery={() =>
              setState((prev) => ({ ...prev, metodo: 'galeria', currentStep: 'step2b' }))
            }
            onComplete={() => goTo('step3')}
          />
        );
      case 'step2b':
        return (
          <Step2BGalleryScreen
            state={state}
            onChange={setState}
            onBackToMethod={() => goTo('step2')}
            onAnalyzePhoto={() => goTo('step3')}
            onSwitchToTraits={() =>
              setState((prev) => ({ ...prev, metodo: 'rasgos', currentStep: 'step2c' }))
            }
          />
        );
      case 'step2c':
        return (
          <Step2CTraitsScreen
            state={state}
            onChange={setState}
            onBackToMethod={() => goTo('step2')}
            onComplete={() => goTo('step3')}
          />
        );
      case 'step3':
        return (
          <Step3DiagnosisScreen
            state={state}
            onChange={setState}
            onBackToMethod={() => goTo('step2')}
            onNext={() => goTo('step4')}
            session={session}
            onOpenAccount={() => setAccountOpen(true)}
          />
        );
      case 'step4':
        return (
          <Step4FormulaScreen
            state={state}
            onChange={setState}
            onBack={() => goTo('step3')}
            onContinueWithFormula={() =>
              setState((prev) => ({
                ...prev,
                rx: { ...prev.rx, skip: false },
                currentStep: 'step5',
              }))
            }
            onContinueWithoutFormula={() =>
              setState((prev) => ({
                ...prev,
                rx: { ...prev.rx, skip: true },
                currentStep: 'step5',
              }))
            }
          />
        );
      case 'step5':
        return (
          <Step5ResultsScreen
            state={state}
            session={session}
            onOpenAccount={() => setAccountOpen(true)}
            onGoToDiagnosis={() => goTo('step3')}
            onSelectFrame={(frameId, openTryOn) =>
              setState((prev) => ({
                ...prev,
                selectedFrameId: frameId,
                currentStep: openTryOn ? 'step6' : 'step5',
              }))
            }
            onBack={() => goTo('step4')}
            onTrySelected={() => goTo('step6')}
          />
        );
      case 'step6':
        return (
          <Step6TryOnScreen
            state={state}
            onChange={setState}
            onBack={() => goTo('step5')}
            onUploadPhotoLater={() => goTo('step2a')}
          />
        );
    }
  };

  return (
    <div
      className={`min-h-screen font-body antialiased transition-colors duration-200 ${
        isDarkScreen
          ? 'bg-dark-surface text-dark-on-surface lg:bg-dark-surface-container-lowest'
          : 'bg-light-surface text-light-on-surface lg:bg-light-surface-container'
      }`}
    >
      <div className="lg:max-w-5xl lg:mx-auto lg:py-6 lg:px-6 flex justify-center lg:gap-8 items-start">
        <div
          className={`w-full max-w-md lg:rounded-2xl lg:overflow-hidden lg:border lg:shadow-sm ${
            isDarkScreen
              ? 'lg:border-dark-outline-variant bg-dark-surface'
              : 'lg:border-light-outline-variant bg-light-surface'
          }`}
        >
          {renderScreen()}
        </div>

        {resumeError && (
          <DismissibleAlert
            className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-md"
            onDismiss={() => setResumeError('')}
          >
            No se pudo reanudar la consulta: {resumeError}
          </DismissibleAlert>
        )}

        {!session && (
          <DesktopDossier
            state={state}
            onNavigate={goTo}
            onSelectFrame={(frameId) =>
              setState((prev) => ({ ...prev, selectedFrameId: frameId, currentStep: 'step6' }))
            }
          />
        )}
      </div>

      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        state={state}
        onNavigate={goTo}
        onSelectFavorite={(frameId) =>
          setState((prev) => ({ ...prev, selectedFrameId: frameId, currentStep: 'step6' }))
        }
        onOpenAccount={() => {
          setMenuOpen(false);
          setAccountOpen(true);
        }}
        onReset={handleReset}
      />
    </div>
  );
}
