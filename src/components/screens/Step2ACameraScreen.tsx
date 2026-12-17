import React, { useEffect, useRef, useState } from 'react';
import {
  Colorimetry,
  ConsultationState,
  FaceShape,
  NasalBridge,
  STITCH_ASSETS,
} from '../../data/matchglasses';
import { SmartImage } from '../SmartImage';

interface Step2ACameraProps {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onBack: () => void;
  onGoGallery: () => void;
  onComplete: () => void;
}

export const Step2ACameraScreen: React.FC<Step2ACameraProps> = ({
  state,
  onChange,
  onBack,
  onGoGallery,
  onComplete,
}) => {
  const [showWarning, setShowWarning] = useState(false);
  const [showNoPhotoPanel, setShowNoPhotoPanel] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async (mode: 'user' | 'environment') => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraNotice('Vista guiada lista (cámara no disponible en este navegador).');
      return;
    }
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setCameraNotice(null);
      setShowWarning(false);
    } catch {
      setCameraActive(false);
      setCameraNotice('Usando retrato de referencia local. Puedes permitir cámara o subir foto.');
    }
  };

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      stopCamera();
    };
  }, []);

  const handleSwitchCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const handleCapture = () => {
    if (cameraActive && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onChange((prev) => ({
          ...prev,
          photoDataUrl: dataUrl,
          photoSource: 'camera',
          photoAnalysis: null,
          photoValidation: { lighting: true, frontal: true, clear: true },
        }));
      }
    } else {
      onChange((prev) => ({
        ...prev,
        photoDataUrl: prev.photoDataUrl || STITCH_ASSETS.portrait,
        photoSource: prev.photoDataUrl ? prev.photoSource : 'default',
      }));
    }
    stopCamera();
    onComplete();
  };

  const faceOptions: { id: FaceShape; label: string }[] = [
    { id: 'ovalado', label: 'Ovalado' },
    { id: 'redondo', label: 'Redondo' },
    { id: 'cuadrado', label: 'Cuadrado' },
    { id: 'diamante', label: 'Corazón' },
  ];

  const bridgeOptions: { id: NasalBridge; label: string }[] = [
    { id: 'medio', label: 'Puente medio' },
    { id: 'alto', label: 'Puente alto' },
    { id: 'bajo', label: 'Puente bajo' },
  ];

  const colorOptions: { id: Colorimetry; label: string }[] = [
    { id: 'calida', label: 'Cálida · Castaño' },
    { id: 'fria', label: 'Fría · Oscuro' },
    { id: 'neutra', label: 'Neutra · Claro' },
  ];

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-dark-surface text-dark-on-surface relative">
      {/* Top Camera Bar */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between z-20">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            onBack();
          }}
          aria-label="Cambiar método de análisis"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowWarning((w) => !w)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant hover:bg-dark-surface-container-high transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md text-dark-primary" aria-hidden="true">
            {showWarning ? 'warning' : 'light_mode'}
          </span>
          <span className="font-label text-label-md text-dark-on-surface whitespace-nowrap">
            {showWarning ? 'Revisar luz' : 'Buena iluminación'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleSwitchCamera}
          aria-label="Cambiar cámara"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            cameraswitch
          </span>
        </button>
      </header>

      {/* Viewfinder & Face Mesh */}
      <main className="flex-1 px-page-margin flex flex-col items-center justify-center gap-3 py-2">
        {/* Step Progress */}
        <div className="w-full flex items-center justify-between gap-3">
          <span className="font-label text-label-sm text-dark-primary whitespace-nowrap">
            Paso 2 de 6 · Captura
          </span>
          <div
            className="flex-1 h-1.5 rounded-full bg-dark-surface-container-high overflow-hidden"
            aria-label="Progreso paso 2 de 6"
          >
            <div className="w-2/6 h-full rounded-full bg-dark-primary transition-all duration-300" />
          </div>
        </div>

        {/* Invalid Photo Warning State with Recovery */}
        {showWarning && (
          <div
            className="w-full rounded-lg bg-warning-container text-on-warning-container border border-warning px-3.5 py-2.5 flex flex-col gap-2"
            role="alert"
          >
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                warning
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-title-sm">Foto no válida por luz o ángulo</span>
                <span className="font-body text-body-sm">
                  Repite la toma con luz frontal o continúa eligiendo tus rasgos.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowWarning(false)}
                className="px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm border border-light-outline-variant cursor-pointer"
              >
                Reintentar toma
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowWarning(false);
                  setShowNoPhotoPanel(true);
                }}
                className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                Elegir rasgos sin foto
              </button>
            </div>
          </div>
        )}

        <div className="relative w-full aspect-[3/4] max-h-[430px] rounded-xl overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest">
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />
          ) : (
            <SmartImage
              src={state.photoDataUrl || STITCH_ASSETS.portrait}
              alt="Vista previa de escaneo facial para análisis de visagismo"
              fallbackIcon="face"
              darkSurface
              className="w-full h-full object-cover object-top"
            />
          )}

          {/* Face Mesh & Corner Reticle SVG */}
          <svg
            viewBox="0 0 300 400"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path d="M40 85 L40 60 L65 60" fill="none" stroke="#E7C17D" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M235 60 L260 60 L260 85" fill="none" stroke="#E7C17D" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M40 295 L40 320 L65 320" fill="none" stroke="#E7C17D" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M235 320 L260 320 L260 295" fill="none" stroke="#E7C17D" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse
              cx="150"
              cy="185"
              rx="68"
              ry="92"
              fill="none"
              stroke="#FFF8F3"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.85"
            />
            <line x1="92" y1="168" x2="208" y2="168" stroke="#E7C17D" strokeWidth="1" opacity="0.75" />
            <line x1="150" y1="98" x2="150" y2="272" stroke="#E7C17D" strokeWidth="1" opacity="0.75" />
            <path d="M100 135 Q150 115 200 135" fill="none" stroke="#FFF8F3" strokeWidth="1" opacity="0.6" />
            <path d="M104 215 Q150 245 196 215" fill="none" stroke="#FFF8F3" strokeWidth="1" opacity="0.6" />
          </svg>

          {/* Overlay Analysis Text & Privacy Chip */}
          <div className="absolute inset-x-3 bottom-3 rounded-lg bg-dark-surface-container/95 border border-dark-outline-variant px-3.5 py-2.5 flex flex-col items-center text-center gap-2">
            <p className="font-body text-body-sm text-dark-on-surface text-pretty">
              {cameraNotice || 'Analizando forma del rostro, rasgos, cabello y colorimetría'}
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container border border-success">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                verified_user
              </span>
              <span className="font-label text-label-sm">Procesamiento local 100% privado</span>
            </span>
          </div>
        </div>

        {/* Inline No-Photo Physical Traits Selector */}
        {showNoPhotoPanel && (
          <section className="w-full rounded-lg bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-3">
            <span className="font-title text-title-sm text-dark-on-surface">
              Características físicas sin foto
            </span>
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                Forma del rostro
              </span>
              <div className="flex flex-wrap gap-1.5">
                {faceOptions.map((opt) => {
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
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm cursor-pointer ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container-high text-dark-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                Puente nasal y rasgos
              </span>
              <div className="flex flex-wrap gap-1.5">
                {bridgeOptions.map((opt) => {
                  const active = state.traits.puente === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          traits: { ...prev.traits, puente: opt.id },
                        }))
                      }
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm cursor-pointer ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container-high text-dark-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-dark-on-surface-variant">
                Colorimetría y cabello
              </span>
              <div className="flex flex-wrap gap-1.5">
                {colorOptions.map((opt) => {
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
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm cursor-pointer ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container-high text-dark-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopCamera();
                onChange((prev) => ({ ...prev, metodo: 'rasgos' }));
                onComplete();
              }}
              className="w-full py-2.5 rounded-full bg-dark-primary text-dark-on-primary text-center font-label text-label-md cursor-pointer"
            >
              Confirmar rasgos y ver diagnóstico
            </button>
          </section>
        )}
      </main>

      {/* Bottom Camera Controls */}
      <footer className="px-page-margin pt-2 pb-5 flex flex-col gap-2.5 bg-dark-surface">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onGoGallery();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
              photo_library
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">Subir desde galería</span>
          </button>

          <button
            type="button"
            onClick={handleCapture}
            aria-label="Capturar rostro y ver diagnóstico estético"
            className="w-14 h-14 rounded-full border-4 border-dark-primary p-1 flex items-center justify-center hover:scale-105 transition-transform duration-state-change ease-state-change shrink-0 cursor-pointer"
          >
            <span className="w-full h-full rounded-full bg-dark-on-surface block" />
          </button>

          <button
            type="button"
            onClick={() => setShowNoPhotoPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
              tune
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">Sin foto (rasgos)</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
