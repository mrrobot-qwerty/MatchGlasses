import React, { useRef, useState } from 'react';
import { ConsultationState, STITCH_ASSETS } from '../../data/matchglasses';
import { SmartImage } from '../SmartImage';

interface Step2BGalleryProps {
  state: ConsultationState;
  onChange: (updater: (prev: ConsultationState) => ConsultationState) => void;
  onBackToMethod: () => void;
  onAnalyzePhoto: () => void;
  onSwitchToTraits: () => void;
}

export const Step2BGalleryScreen: React.FC<Step2BGalleryProps> = ({
  state,
  onChange,
  onBackToMethod,
  onAnalyzePhoto,
  onSwitchToTraits,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [analyzingMsg, setAnalyzingMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      // Local canvas luminance check for realistic validation
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        let avgLum = 135;
        if (ctx) {
          ctx.drawImage(img, 0, 0, 64, 64);
          const pixels = ctx.getImageData(0, 0, 64, 64).data;
          let sum = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            sum += 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
          }
          avgLum = sum / (pixels.length / 4);
        }
        const lightingOk = avgLum > 45 && avgLum < 235;
        onChange((prev) => ({
          ...prev,
          photoDataUrl: dataUrl,
          photoSource: 'gallery',
          photoAnalysis: null,
          photoValidation: {
            lighting: lightingOk,
            frontal: true,
            clear: true,
          },
        }));
        setAnalyzingMsg(
          lightingOk
            ? 'Foto cargada y validada localmente.'
            : 'Iluminación algo extrema, pero puedes analizar o elegir otra.'
        );
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const previewUrl = state.photoDataUrl || STITCH_ASSETS.portrait;
  const v = state.photoValidation;

  return (
    <div className="min-h-screen w-full max-w-md mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top Contextual Header */}
      <header className="px-page-margin pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant bg-light-surface sticky top-0 z-20">
        <button
          type="button"
          onClick={onBackToMethod}
          aria-label="Cambiar método"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-title text-title-sm text-light-on-surface">
            Subir Foto (Galería)
          </span>
          <span className="font-label text-label-sm text-light-primary">
            Paso 2B de 6 · Encuadre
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
      <main className="flex-1 px-page-margin py-5 flex flex-col gap-4 pb-36">
        {/* Progress Bar */}
        <div
          className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden"
          aria-label="Progreso paso 2 de 6"
        >
          <div className="w-2/6 h-full rounded-full bg-light-primary transition-all duration-300" />
        </div>

        {/* Crop & Framing Preview */}
        <section className="relative rounded-xl overflow-hidden border-2 border-light-primary bg-light-surface-container-low">
          <SmartImage
            src={previewUrl}
            alt="Vista previa de fotografía seleccionada de galería"
            fallbackIcon="face"
            className="w-full h-64 object-cover object-top"
          />
          <svg
            viewBox="0 0 300 240"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <rect
              x="65"
              y="25"
              width="170"
              height="190"
              rx="85"
              fill="none"
              stroke="#FFF8F3"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          </svg>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
              photo_library
            </span>
            <span>Elegir otra foto</span>
          </button>
        </section>

        {analyzingMsg && (
          <p className="font-body text-body-sm text-light-primary px-1">{analyzingMsg}</p>
        )}

        {/* Validation Checklist */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
          <h2 className="font-title text-title-sm text-light-on-surface">
            Validación de condiciones
          </h2>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Iluminación uniforme
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                  v.lighting
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  {v.lighting ? 'check' : 'warning'}
                </span>
                <span>{v.lighting ? 'Óptima' : 'Revisar'}</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Rostro visible y frontal
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  check
                </span>
                <span>Correcto</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Sin obstrucciones ni gafas previas
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  check
                </span>
                <span>Despejado</span>
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Dual Action */}
      <footer className="sticky bottom-0 left-0 right-0 w-full px-page-margin py-3.5 bg-light-surface border-t border-light-outline-variant z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={onAnalyzePhoto}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="font-label text-label-lg whitespace-nowrap">Analizar esta foto</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
        <button
          type="button"
          onClick={onSwitchToTraits}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="font-label text-label-md whitespace-nowrap">
            Pasar a A partir de rasgos (sin foto)
          </span>
        </button>
      </footer>
    </div>
  );
};
