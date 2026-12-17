export type StepId =
  | 'step1'
  | 'step2'
  | 'step2a'
  | 'step2b'
  | 'step2c'
  | 'step3'
  | 'step4'
  | 'step5'
  | 'step6';

export type EyewearType = 'sol' | 'formula' | 'descanso';
export type StyleLine = 'femenina' | 'masculina' | 'unisex';
export type StylePreference = 'clasico' | 'moderno' | 'minimalista' | 'deportivo' | 'llamativo';
export type SizePreference = 'grandes' | 'medianas' | 'pequenas';
export type HairLength = 'corto' | 'medio' | 'largo';
export type HairTone = 'castano' | 'negro' | 'rubio';
export type AnalysisMethod = 'camara' | 'galeria' | 'rasgos';
export type FaceShape = 'ovalado' | 'redondo' | 'cuadrado' | 'diamante';
export type NasalBridge = 'bajo' | 'medio' | 'alto';
export type Colorimetry = 'calida' | 'fria' | 'neutra';
export type ViewMode = 'foto' | 'referencia';
export type SizeComparison = 'pequena' | 'mediana' | 'grande';

export interface ConsultationState {
  consultationId: string | null;
  photoAnalysis: PhotoAnalysis | null;
  currentStep: StepId;
  tipo: EyewearType;
  linea: StyleLine;
  preferencias: StylePreference[];
  tamano: SizePreference;
  cabelloAjustarLuego: boolean;
  cabelloLargo: HairLength;
  cabelloTono: HairTone;
  metodo: AnalysisMethod;
  photoDataUrl: string | null;
  photoSource: 'default' | 'camera' | 'gallery';
  photoValidation: {
    lighting: boolean;
    frontal: boolean;
    clear: boolean;
  };
  traits: {
    rostro: FaceShape;
    puente: NasalBridge;
    cabelloConfirmed: string;
    colorimetria: Colorimetry;
  };
  rx: {
    skip: boolean;
    odSph: string;
    odCyl: string;
    odAxis: string;
    oiSph: string;
    oiCyl: string;
    oiAxis: string;
    preset: string | null;
  };
  selectedFrameId: string;
  favorites: string[];
  tryOn: {
    viewMode: ViewMode;
    sizeCmp: SizeComparison;
    offsetY: number;
    offsetX: number;
    scale: number;
  };
}

export interface PhotoAnalysis {
  persona_detectada: boolean;
  rostro_visible: boolean;
  forma_rostro: string;
  color_ojos: string;
  colorimetria: string;
  corte_cabello: string;
  estilo_vestimenta: string;
  observaciones: string;
}

export function parsePhotoAnalysis(value: unknown): PhotoAnalysis | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const analysis = value as Record<string, unknown>;
  const {
    persona_detectada,
    rostro_visible,
    forma_rostro,
    color_ojos,
    colorimetria,
    corte_cabello,
    estilo_vestimenta,
    observaciones,
  } = analysis;
  if (
    typeof persona_detectada !== 'boolean' ||
    typeof rostro_visible !== 'boolean' ||
    typeof forma_rostro !== 'string' ||
    typeof color_ojos !== 'string' ||
    typeof colorimetria !== 'string' ||
    typeof corte_cabello !== 'string' ||
    typeof estilo_vestimenta !== 'string' ||
    typeof observaciones !== 'string'
  ) return null;
  return {
    persona_detectada,
    rostro_visible,
    forma_rostro,
    color_ojos,
    colorimetria,
    corte_cabello,
    estilo_vestimenta,
    observaciones,
  };
}

export interface FrameProduct {
  id: string;
  rank?: number;
  name: string;
  shortName: string;
  imageUrl: string;
  shape: 'wellington' | 'panto' | 'cat-eye' | 'geometric' | 'aviator' | 'rimless';
  material: string;
  palette: Colorimetry[];
  styles: StylePreference[];
  lines: StyleLine[];
  supportedSizes: SizePreference[];
  bridgeMm: number;
  widthMm: number;
  priceCop: number;
  baseAestheticMatch: number;
  baseFunctionalMatch: number;
  tags: string[];
  badgeTag: string;
  strokeColor: string;
  fillAccent: string;
  rimThickness: number;
  isAlternative?: boolean;
  maxRecommendedDiopter: number;
}

export const STITCH_ASSETS = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrBBhM3VzNVomEVJcu5eNBZIwwYbe50HqSvcHBq74jXfFFjcCfJckRkhv1Pal_qtGq5iwBU5GQLxR7HnKB4MplrVASDMTm8pfuFcLT57I9smxBSWRJ_FJPZM9gGaJlen9iQmwaxY7SJkHJI24mmK2kzn64E5xAfky0ZpSTFdp6HLk_DPTOZ8cKusQ9UU53Rl2b89vEcGAuKqNVPdFh-hse-OvkC4C8WGsJkpb9xMTXJ4jidXPzes4e1snZM',
  portrait:
    'https://lh3.googleusercontent.com/aida/ALJJyrBvqSCCeuWXEU6v-NQI6YGgRUnxlLM2n0IHhC-3sgxxXT31RmuAAsmMQbBSMRYxq1Wv_vpsnteYx1hPCFiEmUZ-CEoPLfrfzstJixIzvJraPlFpIxGRzW4M-WcnG4YmW4zi0um9t9Y27nGySJEws9eI9jnluA9_KgoOwQUj2C_H7PCx_YnYi_4M8Ko6OfyIyIsOjF7_jHNsTiIya4I7g9O7yM1pLyxirX3JgXyFbwpluMaESoNmeg',
  portraitAr:
    'https://lh3.googleusercontent.com/aida/ALJJyrAF7KvqAxCtyfg-2RXlEhc1-ToD0CsPmMuxcvwPu-rjrNuqrliq18OuJvRmIuuJi0fByAlA7p3_2OMg47UYeC3H67dPOSkFenFr9jF2WQrUH0bajJcmubDt-NQnL8_1H3kqtiO6Bz3ktYNtaqovH-2iI9dnE2MUDP_kr_NF8RXSgjmFrNfngLOXJvfLExb7TXo5zrK_DpkUGwJnveWgqvEgjdqPcT6yQ4unqzHG_x3k6h4Bcg2mix-Nqm0',
};

export const TOP_6_FRAMES: FrameProduct[] = [
  {
    id: 'carey-acetato',
    name: 'Carey Acetato',
    shortName: 'Carey Acetato Clásico',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrB_gWvoq4oF1q724iw6RMaN1_2cE_iBLQDSjuf_jcvBusmL5O1Vc5Lbb46aUi0hET8rj1Nz_QracLamimHcIS3XnZ-gEe8HgyFAO4Kzx1mO-_XpdSjhzL2VU-ZYBWSz-tTFcol8iEgcvgPt4135qFmYmOlWiJBL_mOKGCw0gUyyZcX_lWdN3fq30XqjJyF5HRRGjdOdCNZkVsNposBnFurFDN5fJZK0xsyClEmjUJzwDYpGCk8',
    shape: 'wellington',
    material: 'Acetato Mazzucchelli',
    palette: ['calida', 'neutra'],
    styles: ['clasico', 'moderno'],
    lines: ['femenina', 'unisex', 'masculina'],
    supportedSizes: ['medianas', 'pequenas'],
    bridgeMm: 18,
    widthMm: 138,
    priceCop: 420000,
    baseAestheticMatch: 98,
    baseFunctionalMatch: 95,
    tags: ['Visagismo', 'Colorimetría'],
    badgeTag: 'Aro 1.67',
    strokeColor: '#5C3A1B',
    fillAccent: 'rgba(198, 167, 107, 0.16)',
    rimThickness: 4.5,
    maxRecommendedDiopter: 8.0,
  },
  {
    id: 'hibrido-metal-tr90',
    name: 'Híbrido Metal / TR90',
    shortName: 'Híbrido Metal TR90',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCy1oMza5Zlxd8odA7Raz3CL3Ksg1NLEkpn-BfjPUQY8RecW3znrBGZ3QUc7v3WI4hP5LiuaRI7BT3tw02NZf2IAJW5N-eFLgq-U2nWZVKcGy7b6m8vT1sV1eyQxBQ3b6I1yO2hzz5h0pLW7TMRo1KodbgURNEKkLBFaiaz389VMjmtoQOI5ueTUJRyhBTBdhRLlq-bD2_Z_RMifBcczb0g_RoCSBaeqv_zP6OQ-XjhlXXesCj3myuNjtU',
    shape: 'geometric',
    material: 'Titanio + TR90',
    palette: ['calida', 'fria', 'neutra'],
    styles: ['moderno', 'minimalista', 'deportivo'],
    lines: ['unisex', 'masculina', 'femenina'],
    supportedSizes: ['medianas', 'grandes'],
    bridgeMm: 19,
    widthMm: 140,
    priceCop: 390000,
    baseAestheticMatch: 95,
    baseFunctionalMatch: 93,
    tags: ['Visagismo', 'Dorado cálido'],
    badgeTag: 'Ligero',
    strokeColor: '#8C6D32',
    fillAccent: 'rgba(231, 193, 125, 0.12)',
    rimThickness: 3.0,
    maxRecommendedDiopter: 5.5,
  },
  {
    id: 'wellington-clasico',
    name: 'Wellington Clásico',
    shortName: 'Wellington Negro Mate',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCBWwJdIO6PjrxZ__g7GEaNQsEzupJ5f5BP4gL6VITVxiXGIIw9m3zl8u5shuopHy2ZnJY2yQrwj_mWX3ImI2S9i6qSC4StPh-YWOrBzZgqzyt8NFYVLCKUjFdowHqFx4pvZN_mlQwy3fYWXoEW4u-gBQccd1WB2LhPLCFy-HLqyjHWUWiRYSpcg1ZLSEmW3MuGuujLtDiTxJM4Hrgk2ePlCnBjAYFEQkZjFSH-dW2hm_W0iHPVFAIQfGrB4-c',
    shape: 'wellington',
    material: 'Acetato Alta Densidad',
    palette: ['fria', 'neutra', 'calida'],
    styles: ['clasico', 'minimalista'],
    lines: ['masculina', 'unisex', 'femenina'],
    supportedSizes: ['medianas', 'grandes'],
    bridgeMm: 18,
    widthMm: 141,
    priceCop: 380000,
    baseAestheticMatch: 94,
    baseFunctionalMatch: 96,
    tags: ['Geométrico'],
    badgeTag: 'Oculta grosor',
    strokeColor: '#1E1B16',
    fillAccent: 'rgba(30, 27, 22, 0.08)',
    rimThickness: 4.8,
    maxRecommendedDiopter: 9.0,
  },
  {
    id: 'oliva-translucido',
    name: 'Oliva Translúcido',
    shortName: 'Oliva Translúcido',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDBKUTm1EJRp0OFxSzfN4voAApBsa6ztivQIuL7okbu3qdWX_rNOO3ySJRvTWOKyIDKxDv-8eP4GyTzxTEMNb2UKy1VsFTsyoXt5PolIq1FBpGAvoZmnNoLyD-24iKB5lb4yNb64ZNkYCZo23tlhM8owbmB173qOekMc7O9JEPaftypEi82krC9Ys2leCn9nCfjrGnkxNSyAx6F3BBDmJK90A05JKCkagjObdOzm_7DAFcZ3iOPBEjOt9vZeIU',
    shape: 'panto',
    material: 'Bio-Acetato Oliva',
    palette: ['calida', 'neutra'],
    styles: ['moderno', 'llamativo'],
    lines: ['femenina', 'unisex'],
    supportedSizes: ['medianas', 'pequenas'],
    bridgeMm: 17,
    widthMm: 136,
    priceCop: 410000,
    baseAestheticMatch: 91,
    baseFunctionalMatch: 94,
    tags: ['Colorimetría'],
    badgeTag: 'Acetato 1.67',
    strokeColor: '#2E6B4E',
    fillAccent: 'rgba(46, 107, 78, 0.14)',
    rimThickness: 4.2,
    maxRecommendedDiopter: 7.5,
  },
  {
    id: 'champan-suave',
    name: 'Champán Suave',
    shortName: 'Champán Cat-Eye',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBc3LskFUdnpfllndw5WIS-db15bAsFjZwss5gHSoWROG7fT4wKYPY7Q-LnsbVVGUqLLcXG-KL0-v8Q61lIXLJSh4sAZovMjSVL4X7z0uonkNHE18IIsMBUa9RMf_cLmMV6SJ6KIMlwRjdxKAo5OWqdAeksLZMTQ4WNLq0v8bnCNKrODSAC3QhUZYB1DK3hHqh6mjdk8K0ZgZrn9of5BEOnscjSH1M0LKYGePlCe32RcgeQJJkl8exBsqTqQwU',
    shape: 'cat-eye',
    material: 'Acetato Cristal Champán',
    palette: ['calida', 'neutra'],
    styles: ['clasico', 'llamativo', 'femenina' as StylePreference],
    lines: ['femenina'],
    supportedSizes: ['medianas', 'grandes'],
    bridgeMm: 17,
    widthMm: 137,
    priceCop: 440000,
    baseAestheticMatch: 89,
    baseFunctionalMatch: 92,
    tags: ['Visagismo'],
    badgeTag: 'Soporte alto',
    strokeColor: '#B89656',
    fillAccent: 'rgba(246, 224, 190, 0.25)',
    rimThickness: 4.0,
    maxRecommendedDiopter: 7.0,
  },
  {
    id: 'havana-panto',
    name: 'Havana Panto',
    shortName: 'Havana Panto Fino',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrB4CDwYngbQRDAnetsfPQF4LIl1ceXyIFc56em0vFvx3tBc2JKNqGx11iT2MIz6PbiDDB1yLI9nsZ8QJOsrVJ5CFgpbxHrXctThWKahTcl8BPzoyuiMwAwcb8DJ2VwCkM_uc0uBi6zSd6I4OKL7EBipOkFlUMEet5XHNDACRFKWUF52HzoPDrWU1293HVSHbCS15d86dFb2-i2HcT9vaI-y4wWdIZmuUrBnJ4GDF7fmRL8Dteq7PufLJZP_',
    shape: 'panto',
    material: 'Acetato Havana Delicado',
    palette: ['calida', 'neutra'],
    styles: ['clasico', 'minimalista'],
    lines: ['unisex', 'femenina', 'masculina'],
    supportedSizes: ['pequenas', 'medianas'],
    bridgeMm: 19,
    widthMm: 135,
    priceCop: 395000,
    baseAestheticMatch: 87,
    baseFunctionalMatch: 93,
    tags: ['Colorimetría'],
    badgeTag: 'Borde fino',
    strokeColor: '#71551C',
    fillAccent: 'rgba(113, 85, 28, 0.14)',
    rimThickness: 3.6,
    maxRecommendedDiopter: 6.5,
  },
];

export const ALTERNATIVE_FRAMES: FrameProduct[] = [
  {
    id: 'titanio-aire-174',
    name: 'Titanio Minimalista 1.74',
    shortName: 'Titanio Al Aire 1.74',
    imageUrl: TOP_6_FRAMES[1].imageUrl,
    shape: 'rimless',
    material: 'Titanio Japonés',
    palette: ['fria', 'neutra', 'calida'],
    styles: ['minimalista', 'moderno'],
    lines: ['unisex', 'masculina', 'femenina'],
    supportedSizes: ['grandes', 'medianas'],
    bridgeMm: 19,
    widthMm: 144,
    priceCop: 560000,
    baseAestheticMatch: 85,
    baseFunctionalMatch: 90,
    tags: ['Titanio', 'Ultra ligero'],
    badgeTag: 'Índice 1.74',
    strokeColor: '#425A80',
    fillAccent: 'rgba(213, 227, 255, 0.12)',
    rimThickness: 1.8,
    isAlternative: true,
    maxRecommendedDiopter: 6.0,
  },
  {
    id: 'aviador-dorado-large',
    name: 'Aviador Dorado Oversize',
    shortName: 'Aviador Dorado XL',
    imageUrl: TOP_6_FRAMES[4].imageUrl,
    shape: 'aviator',
    material: 'Acero Inoxidable + Plaquetas',
    palette: ['calida', 'neutra'],
    styles: ['llamativo', 'moderno'],
    lines: ['unisex', 'masculina', 'femenina'],
    supportedSizes: ['grandes'],
    bridgeMm: 16,
    widthMm: 146,
    priceCop: 430000,
    baseAestheticMatch: 84,
    baseFunctionalMatch: 86,
    tags: ['Gran formato'],
    badgeTag: '1.74 recomendado',
    strokeColor: '#C6A76B',
    fillAccent: 'rgba(198, 167, 107, 0.14)',
    rimThickness: 2.2,
    isAlternative: true,
    maxRecommendedDiopter: 4.5,
  },
  {
    id: 'geometrico-plata-fria',
    name: 'Hexagonal Plata Cepillada',
    shortName: 'Hexagonal Plata',
    imageUrl: TOP_6_FRAMES[1].imageUrl,
    shape: 'geometric',
    material: 'Titanio Cepillado',
    palette: ['fria', 'neutra'],
    styles: ['moderno', 'minimalista'],
    lines: ['unisex', 'femenina'],
    supportedSizes: ['medianas', 'grandes'],
    bridgeMm: 18,
    widthMm: 140,
    priceCop: 485000,
    baseAestheticMatch: 83,
    baseFunctionalMatch: 91,
    tags: ['Paleta fría'],
    badgeTag: 'Titanio 1.74',
    strokeColor: '#64748B',
    fillAccent: 'rgba(175, 200, 243, 0.14)',
    rimThickness: 2.4,
    isAlternative: true,
    maxRecommendedDiopter: 5.5,
  },
  {
    id: 'sport-tr90-wrap',
    name: 'Activo TR90 Envolvente',
    shortName: 'Sport TR90',
    imageUrl: TOP_6_FRAMES[2].imageUrl,
    shape: 'wellington',
    material: 'TR90 Flexible',
    palette: ['fria', 'neutra', 'calida'],
    styles: ['deportivo', 'moderno'],
    lines: ['masculina', 'unisex'],
    supportedSizes: ['grandes', 'medianas'],
    bridgeMm: 17,
    widthMm: 143,
    priceCop: 360000,
    baseAestheticMatch: 82,
    baseFunctionalMatch: 94,
    tags: ['Deportivo', 'Impacto'],
    badgeTag: 'TR90 1.67',
    strokeColor: '#34302B',
    fillAccent: 'rgba(52, 48, 43, 0.12)',
    rimThickness: 3.8,
    isAlternative: true,
    maxRecommendedDiopter: 7.0,
  },
];

export const INITIAL_STATE: ConsultationState = {
  consultationId: null,
  photoAnalysis: null,
  currentStep: 'step1',
  tipo: 'formula',
  linea: 'femenina',
  preferencias: ['clasico'],
  tamano: 'medianas',
  cabelloAjustarLuego: false,
  cabelloLargo: 'medio',
  cabelloTono: 'castano',
  metodo: 'camara',
  photoDataUrl: null,
  photoSource: 'default',
  photoValidation: {
    lighting: true,
    frontal: true,
    clear: true,
  },
  traits: {
    rostro: 'ovalado',
    puente: 'medio',
    cabelloConfirmed: 'Castaño medio',
    colorimetria: 'calida',
  },
  rx: {
    skip: false,
    odSph: '-4.25',
    odCyl: '-1.25',
    odAxis: '175°',
    oiSph: '-4.00',
    oiCyl: '-1.00',
    oiAxis: '180°',
    preset: '-4.25',
  },
  selectedFrameId: 'carey-acetato',
  favorites: [],
  tryOn: {
    viewMode: 'foto',
    sizeCmp: 'mediana',
    offsetY: 0,
    offsetX: 0,
    scale: 1,
  },
};

export function parseDiopter(val: string): number {
  const cleaned = val.replace(',', '.').replace(/[^0-9.+-]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function evaluatePrescription(rx: ConsultationState['rx']) {
  if (rx.skip) {
    return {
      maxSph: 0,
      maxTotal: 0,
      levelLabel: 'Sin fórmula ingresada',
      bannerTitle: 'Evaluación estética pura (sin fórmula)',
      bannerDetail: 'Recomendamos índice estándar 1.50 o filtro luz azul · Compatible con todo tipo de aro',
      recommendedIndex: '1.50',
      summaryTag: 'sin fórmula (índice 1.50)',
      isHigh: false,
    };
  }

  const odSph = Math.abs(parseDiopter(rx.odSph));
  const oiSph = Math.abs(parseDiopter(rx.oiSph));
  const odCyl = Math.abs(parseDiopter(rx.odCyl));
  const oiCyl = Math.abs(parseDiopter(rx.oiCyl));

  const maxSph = Math.max(odSph, oiSph);
  const maxTotal = Math.max(odSph + odCyl * 0.5, oiSph + oiCyl * 0.5);

  if (maxSph === 0 && odCyl === 0 && oiCyl === 0) {
    return {
      maxSph: 0,
      maxTotal: 0,
      levelLabel: 'Sin fórmula (0.00 dp)',
      bannerTitle: 'Sin fórmula (0.00 dp)',
      bannerDetail: 'Índice 1.50 estándar o antirreflejo · Libre elección de aro metálico o acetato',
      recommendedIndex: '1.50',
      summaryTag: '0.00 dp (Índice 1.50)',
      isHigh: false,
    };
  }

  if (maxTotal >= 5.5) {
    return {
      maxSph,
      maxTotal,
      levelLabel: `Fórmula Muy Alta (-${maxSph.toFixed(2)} dp)`,
      bannerTitle: `Fórmula Muy Alta (-${maxSph.toFixed(2)} dp)`,
      bannerDetail: 'Índice 1.74 ultra delgado recomendado · Aro completo en Acetato para ocultar espesor',
      recommendedIndex: '1.74',
      summaryTag: `-${maxSph.toFixed(2)} dp (Índice 1.74)`,
      isHigh: true,
    };
  }

  if (maxTotal >= 3.5) {
    return {
      maxSph,
      maxTotal,
      levelLabel: `Fórmula Alta (-${maxSph.toFixed(2)} dp)`,
      bannerTitle: `Fórmula Alta (-${maxSph.toFixed(2)} dp)`,
      bannerDetail: 'Índice 1.67 recomendado · Aro completo en Acetato o TR90',
      recommendedIndex: '1.67',
      summaryTag: `-${maxSph.toFixed(2)} dp (Índice 1.67)`,
      isHigh: true,
    };
  }

  if (maxTotal >= 1.75) {
    return {
      maxSph,
      maxTotal,
      levelLabel: `Fórmula Moderada (-${maxSph.toFixed(2)} dp)`,
      bannerTitle: `Fórmula Moderada (-${maxSph.toFixed(2)} dp)`,
      bannerDetail: 'Índice 1.61 delgado recomendado · Excelente compatibilidad en acetato y metal',
      recommendedIndex: '1.61',
      summaryTag: `-${maxSph.toFixed(2)} dp (Índice 1.61)`,
      isHigh: false,
    };
  }

  return {
    maxSph,
    maxTotal,
    levelLabel: `Fórmula Leve (-${maxSph.toFixed(2)} dp)`,
    bannerTitle: `Fórmula Leve (-${maxSph.toFixed(2)} dp)`,
    bannerDetail: 'Índice 1.56 recomendado · Compatible con monturas ligeras, híbridas y al aire',
    recommendedIndex: '1.56',
    summaryTag: `-${maxSph.toFixed(2)} dp (Índice 1.56)`,
    isHigh: false,
  };
}

export function getDiagnosisDetails(state: ConsultationState) {
  const rostroMap: Record<FaceShape, { title: string; suggestion: string }> = {
    ovalado: {
      title: 'Ovalado / Corazón con pómulos armónicos',
      suggestion: 'Formas geométricas suaves / Wellington',
    },
    redondo: {
      title: 'Redondo con líneas suaves y mejillas plenas',
      suggestion: 'Monturas angulares, Wellington o Cat-Eye estructurado',
    },
    cuadrado: {
      title: 'Cuadrado con mandíbula definida y frente amplia',
      suggestion: 'Formas Panto redondeadas o curvas suaves en acetato',
    },
    diamante: {
      title: 'Diamante con pómulos prominentes y mentón fino',
      suggestion: 'Cat-Eye sutil, Panto superior acentuado o híbridos ligeros',
    },
  };

  const colorMap: Record<
    Colorimetry,
    {
      label: string;
      subtones: { color: string; name: string }[];
      palette: { color: string; name: string }[];
    }
  > = {
    calida: {
      label: 'Otoño Cálido (Carey, Dorado, Oliva)',
      subtones: [
        { color: '#F6E0BE', name: 'Marfil cálido' },
        { color: '#C6A76B', name: 'Dorado' },
      ],
      palette: [
        { color: '#71551C', name: 'Carey' },
        { color: '#C6A76B', name: 'Champán' },
        { color: '#2E6B4E', name: 'Oliva' },
      ],
    },
    fria: {
      label: 'Invierno Frío (Negro, Plata, Azul)',
      subtones: [
        { color: '#E8EEF5', name: 'Porcelana fría' },
        { color: '#94A3B8', name: 'Plata' },
      ],
      palette: [
        { color: '#1E1B16', name: 'Negro' },
        { color: '#425A80', name: 'Azul pizarra' },
        { color: '#AFC8F3', name: 'Hielo' },
      ],
    },
    neutra: {
      label: 'Neutro Equilibrado (Havana, Champán, Carey)',
      subtones: [
        { color: '#EFE7DF', name: 'Beige neutro' },
        { color: '#C6A76B', name: 'Oro suave' },
      ],
      palette: [
        { color: '#6C5C42', name: 'Havana' },
        { color: '#2E6B4E', name: 'Oliva' },
        { color: '#425A80', name: 'Grafito' },
      ],
    },
  };

  const rostroInfo = rostroMap[state.traits.rostro];
  const colorInfo = colorMap[state.traits.colorimetria];

  return {
    rostroText: rostroInfo.title,
    colorimetriaText: colorInfo.label,
    sugerenciaText:
      state.preferencias.includes('minimalista') && state.traits.rostro === 'ovalado'
        ? 'Híbrido Metal/TR90 o Wellington minimalista'
        : rostroInfo.suggestion,
    subtones: colorInfo.subtones,
    palette: colorInfo.palette,
  };
}

export function rankFrames(state: ConsultationState): {
  top6: Array<FrameProduct & { matchScore: number; functionalScore: number }>;
  alternatives: Array<FrameProduct & { matchScore: number; functionalScore: number }>;
} {
  const rxEval = evaluatePrescription(state.rx);

  const scoreFrame = (frame: FrameProduct) => {
    let aesthetic = frame.baseAestheticMatch;
    if (frame.palette.includes(state.traits.colorimetria)) aesthetic += 2;
    else aesthetic -= 4;

    if (frame.lines.includes(state.linea)) aesthetic += 1;
    else aesthetic -= 3;

    const prefHits = state.preferencias.filter((p) => frame.styles.includes(p)).length;
    aesthetic += prefHits * 2;

    if (frame.supportedSizes.includes(state.tamano)) aesthetic += 1;
    else aesthetic -= 3;

    // Face shape boosts
    if (state.traits.rostro === 'cuadrado' && frame.shape === 'panto') aesthetic += 3;
    if (state.traits.rostro === 'redondo' && (frame.shape === 'wellington' || frame.shape === 'cat-eye'))
      aesthetic += 3;
    if (state.traits.rostro === 'diamante' && (frame.shape === 'cat-eye' || frame.shape === 'panto'))
      aesthetic += 2;

    let functional = frame.baseFunctionalMatch;
    if (!state.rx.skip && rxEval.maxTotal > frame.maxRecommendedDiopter) {
      functional -= 8;
    } else if (rxEval.isHigh && frame.rimThickness >= 4) {
      functional += 2;
    }

    const matchScore = Math.max(76, Math.min(99, Math.round(aesthetic)));
    const functionalScore = Math.max(78, Math.min(99, Math.round(functional)));
    return { ...frame, matchScore, functionalScore };
  };

  // Preserve iconic #1 Carey Acetato when defaults match, while responding dynamically to changes
  const scoredTop = TOP_6_FRAMES.map(scoreFrame).sort((a, b) => b.matchScore - a.matchScore);
  const scoredAlts = ALTERNATIVE_FRAMES.map(scoreFrame).sort((a, b) => b.matchScore - a.matchScore);

  return { top6: scoredTop, alternatives: scoredAlts };
}

export function buildFrameReason(
  frame: FrameProduct,
  state: ConsultationState,
  rxEval: ReturnType<typeof evaluatePrescription>
): string {
  const paletteWord =
    state.traits.colorimetria === 'calida'
      ? 'paleta Otoño'
      : state.traits.colorimetria === 'fria'
        ? 'paleta Fría'
        : 'paleta Neutra';

  const rxText = state.rx.skip
    ? 'ofrece equilibrio visual y ligereza diaria.'
    : rxEval.isHigh
      ? `su aro en ${frame.material.toLowerCase()} oculta el borde de -${rxEval.maxSph.toFixed(2)} dp.`
      : `se adapta con ligereza a tu fórmula de -${rxEval.maxSph.toFixed(2)} dp (índice ${rxEval.recommendedIndex}).`;

  return `Su diseño ${frame.name} armoniza con tu ${paletteWord} y rostro ${state.traits.rostro}, y ${rxText}`;
}
