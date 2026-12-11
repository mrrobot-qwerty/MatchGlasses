import React from 'react';
import { FrameProduct } from '../data/matchglasses';

interface FrameOverlaySvgProps {
  frame: FrameProduct;
  offsetX: number;
  offsetY: number;
  scale: number;
}

export const FrameOverlaySvg: React.FC<FrameOverlaySvgProps> = ({
  frame,
  offsetX,
  offsetY,
  scale,
}) => {
  const stroke = frame.strokeColor;
  const fill = frame.fillAccent;
  const sw = frame.rimThickness;

  const renderShape = () => {
    switch (frame.shape) {
      case 'panto':
        return (
          <g>
            <circle cx="88" cy="54" r="34" fill={fill} stroke={stroke} strokeWidth={sw} />
            <circle cx="192" cy="54" r="34" fill={fill} stroke={stroke} strokeWidth={sw} />
            <path d="M122 46 Q140 36 158 46" fill="none" stroke={stroke} strokeWidth={sw * 0.9} strokeLinecap="round" />
            <line x1="40" y1="45" x2="54" y2="47" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
            <line x1="226" y1="47" x2="240" y2="45" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          </g>
        );
      case 'cat-eye':
        return (
          <g>
            <path
              d="M46 36 Q86 34 122 46 Q124 80 86 84 Q50 82 46 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <path
              d="M234 36 Q194 34 158 46 Q156 80 194 84 Q230 82 234 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <path d="M122 47 Q140 40 158 47" fill="none" stroke={stroke} strokeWidth={sw * 0.9} />
            <line x1="36" y1="36" x2="48" y2="38" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
            <line x1="232" y1="38" x2="244" y2="36" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          </g>
        );
      case 'geometric':
        return (
          <g>
            <polygon
              points="52,40 84,32 118,40 116,74 84,82 54,74"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <polygon
              points="162,40 196,32 228,40 226,74 196,82 164,74"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <path d="M118 44 Q140 38 162 44" fill="none" stroke={stroke} strokeWidth={sw * 0.85} />
            <line x1="38" y1="42" x2="52" y2="42" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
            <line x1="228" y1="42" x2="242" y2="42" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          </g>
        );
      case 'aviator':
        return (
          <g>
            <path
              d="M48 38 Q88 32 124 42 Q122 88 86 90 Q48 86 48 38 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
            />
            <path
              d="M232 38 Q192 32 156 42 Q158 88 194 90 Q232 86 232 38 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
            />
            <line x1="112" y1="36" x2="168" y2="36" stroke={stroke} strokeWidth={sw * 0.85} />
            <path d="M124 46 Q140 40 156 46" fill="none" stroke={stroke} strokeWidth={sw * 0.85} />
          </g>
        );
      case 'rimless':
        return (
          <g>
            <rect
              x="52"
              y="38"
              width="70"
              height="44"
              rx="14"
              fill="rgba(213, 227, 255, 0.16)"
              stroke="rgba(148, 163, 184, 0.7)"
              strokeWidth={1.2}
              strokeDasharray="3 2"
            />
            <rect
              x="158"
              y="38"
              width="70"
              height="44"
              rx="14"
              fill="rgba(213, 227, 255, 0.16)"
              stroke="rgba(148, 163, 184, 0.7)"
              strokeWidth={1.2}
              strokeDasharray="3 2"
            />
            <path d="M122 48 Q140 42 158 48" fill="none" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
            <line x1="38" y1="48" x2="54" y2="48" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
            <line x1="226" y1="48" x2="242" y2="48" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        );
      case 'wellington':
      default:
        return (
          <g>
            <path
              d="M48 36 Q88 32 124 38 Q126 78 96 82 Q52 84 48 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <path
              d="M232 36 Q192 32 156 38 Q154 78 184 82 Q228 84 232 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <path d="M124 44 Q140 37 156 44" fill="none" stroke={stroke} strokeWidth={sw * 0.95} strokeLinecap="round" />
            <line x1="38" y1="40" x2="50" y2="41" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
            <line x1="230" y1="41" x2="242" y2="40" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out"
      style={{
        transform: `translate(${offsetX}px, ${offsetY - 14}px) scale(${scale})`,
      }}
    >
      <svg viewBox="0 0 280 110" className="w-[62%] max-w-[240px] drop-shadow-md" aria-hidden="true">
        {renderShape()}
        {/* Subtle lens reflection */}
        <path d="M62 48 L74 66" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M174 48 L186 66" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};
