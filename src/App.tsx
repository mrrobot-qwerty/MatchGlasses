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
import { ConsultationState, INITIAL_STATE, StepId } from './data/matchglasses';
import { AccountScreen } from './components/screens/AccountScreen';

const STORAGE_KEY = 'matchglasses_consultation_v1';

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

        <DesktopDossier
          state={state}
          onNavigate={goTo}
          onSelectFrame={(frameId) =>
            setState((prev) => ({ ...prev, selectedFrameId: frameId, currentStep: 'step6' }))
          }
        />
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
