import { EngineParams } from '../engine/calculations';

export interface EnginePreset {
  id: string;
  name: string;
  subtitle: string;
  params: EngineParams;
  drivetrainPreset: {
    tireWidthMm: number;
    tireAspectPct: number;
    rimDiameterIn: number;
    finalDriveRatio: number;
    gearRatios: number[];
  };
}

export const ENGINE_PRESETS: EnginePreset[] = [
  {
    id: '20t_dohc',
    name: '2.0L Turbo DOHC (Inyección Directa)',
    subtitle: '4 Cilindros en Línea · 1.15 bar Boost · 7,000 RPM',
    params: {
      boreMm: 82.5,
      strokeMm: 92.8,
      cylinders: 4,
      chamberVolumeCc: 46,
      gasketThicknessMm: 1.0,
      gasketBoreMm: 83.5,
      deckClearanceMm: 0.4,
      pistonDishCc: 9.0,
      redlineRpm: 7000,
      volumetricEfficiencyPct: 96,
      boostBar: 1.15,
      fuelType: 'gasolina',
    },
    drivetrainPreset: {
      tireWidthMm: 225,
      tireAspectPct: 45,
      rimDiameterIn: 17,
      finalDriveRatio: 3.94,
      gearRatios: [3.77, 2.09, 1.47, 1.15, 0.92, 0.76],
    },
  },
  {
    id: '50_v8',
    name: '5.0L V8 Atmosférico DOHC',
    subtitle: '8 Cilindros en V · Aspiración Natural · 7,500 RPM',
    params: {
      boreMm: 93.0,
      strokeMm: 92.7,
      cylinders: 8,
      chamberVolumeCc: 55,
      gasketThicknessMm: 1.0,
      gasketBoreMm: 94.0,
      deckClearanceMm: 0.3,
      pistonDishCc: -2.0,
      redlineRpm: 7500,
      volumetricEfficiencyPct: 102,
      boostBar: 0,
      fuelType: 'gasolina',
    },
    drivetrainPreset: {
      tireWidthMm: 255,
      tireAspectPct: 40,
      rimDiameterIn: 19,
      finalDriveRatio: 3.73,
      gearRatios: [3.66, 2.43, 1.69, 1.32, 1.0, 0.75],
    },
  },
  {
    id: '28_diesel',
    name: '2.8L Diésel Common-Rail VGT',
    subtitle: '4 Cilindros · Alto Par · 1.50 bar · 4,400 RPM',
    params: {
      boreMm: 92.0,
      strokeMm: 103.6,
      cylinders: 4,
      chamberVolumeCc: 18,
      gasketThicknessMm: 1.15,
      gasketBoreMm: 93.0,
      deckClearanceMm: 0.5,
      pistonDishCc: 20.0,
      redlineRpm: 4400,
      volumetricEfficiencyPct: 92,
      boostBar: 1.5,
      fuelType: 'diesel',
    },
    drivetrainPreset: {
      tireWidthMm: 265,
      tireAspectPct: 65,
      rimDiameterIn: 17,
      finalDriveRatio: 3.91,
      gearRatios: [4.31, 2.33, 1.44, 1.0, 0.79, 0.65],
    },
  },
  {
    id: '16_urbano',
    name: '1.6L 16V Atmosférico Urbano',
    subtitle: '4 Cilindros · Aspiración Natural · 6,400 RPM',
    params: {
      boreMm: 79.0,
      strokeMm: 81.5,
      cylinders: 4,
      chamberVolumeCc: 38,
      gasketThicknessMm: 0.9,
      gasketBoreMm: 80.0,
      deckClearanceMm: 0.4,
      pistonDishCc: 2.0,
      redlineRpm: 6400,
      volumetricEfficiencyPct: 89,
      boostBar: 0,
      fuelType: 'gasolina',
    },
    drivetrainPreset: {
      tireWidthMm: 195,
      tireAspectPct: 55,
      rimDiameterIn: 16,
      finalDriveRatio: 4.11,
      gearRatios: [3.55, 1.91, 1.31, 0.97, 0.78],
    },
  },
];

export interface TorqueSequenceSpec {
  id: string;
  name: string;
  subtitle: string;
  stages: string[];
  bolts: Array<{ step: number; x: number; y: number; label: string }>;
  viewBox: string;
  notes: string;
}

export const TORQUE_SEQUENCES: TorqueSequenceSpec[] = [
  {
    id: 'culata_4l',
    name: 'Culata 4 Cilindros en Línea (10 Pernos)',
    subtitle: 'Patrón espiral desde el centro hacia los extremos',
    viewBox: '0 0 420 180',
    stages: [
      'Paso 1: Asentar todos los pernos en orden 1→10 a 30 Nm',
      'Paso 2: Reapretar en orden 1→10 a 60 Nm',
      'Paso 3: Giro angular +90° (1/4 de vuelta) en orden 1→10',
      'Paso 4: Giro angular final +90° en orden 1→10 (no reutilizar pernos TTY)',
    ],
    bolts: [
      { step: 8, x: 55, y: 48, label: '8' },
      { step: 4, x: 132, y: 48, label: '4' },
      { step: 1, x: 210, y: 48, label: '1' },
      { step: 5, x: 288, y: 48, label: '5' },
      { step: 9, x: 365, y: 48, label: '9' },
      { step: 10, x: 55, y: 132, label: '10' },
      { step: 6, x: 132, y: 132, label: '6' },
      { step: 2, x: 210, y: 132, label: '2' },
      { step: 3, x: 288, y: 132, label: '3' },
      { step: 7, x: 365, y: 132, label: '7' },
    ],
    notes: 'Limpiar roscas del monoblock con aire comprimido y machuelo limpiador; el aceite atrapado en fondo ciego puede fisurar el bloque.',
  },
  {
    id: 'rueda_5_birlos',
    name: 'Maza / Llanta de 5 Birlos (Patrón Estrella)',
    subtitle: 'Secuencia cruzada para evitar alabeo del disco de freno',
    viewBox: '0 0 260 220',
    stages: [
      'Paso 1: Enroscar las 5 tuercas/birlos a mano con la rueda suspendida',
      'Paso 2: Aproximar en patrón estrella 1→5 a 45 Nm',
      'Paso 3: Con rueda apoyada levemente, torquear en estrella 1→5 a 110–130 Nm (según OEM)',
    ],
    bolts: [
      { step: 1, x: 130, y: 36, label: '1' },
      { step: 3, x: 204, y: 90, label: '3' },
      { step: 5, x: 176, y: 176, label: '5' },
      { step: 2, x: 84, y: 176, label: '2' },
      { step: 4, x: 56, y: 90, label: '4' },
    ],
    notes: 'Nunca aplicar pistola de impacto directamente al torque final; usar llave dinamométrica calibrada.',
  },
  {
    id: 'culata_v6_banco',
    name: 'Culata Bancada V6 / 3 Cilindros (8 Pernos)',
    subtitle: 'Apriete centrífugo simétrico por bancada',
    viewBox: '0 0 360 180',
    stages: [
      'Paso 1: Pre-apriete en orden 1→8 a 25 Nm',
      'Paso 2: Apriete intermedio en orden 1→8 a 55 Nm',
      'Paso 3: Torque angular +90° y +45° según manual de fabricante',
    ],
    bolts: [
      { step: 6, x: 65, y: 48, label: '6' },
      { step: 2, x: 142, y: 48, label: '2' },
      { step: 3, x: 218, y: 48, label: '3' },
      { step: 7, x: 295, y: 48, label: '7' },
      { step: 8, x: 65, y: 132, label: '8' },
      { step: 4, x: 142, y: 132, label: '4' },
      { step: 1, x: 218, y: 132, label: '1' },
      { step: 5, x: 295, y: 132, label: '5' },
    ],
    notes: 'Verificar planitud de culata con regla rectificada y galgas antes de montar empaque nuevo (tolerancia máx. típica 0.05 mm).',
  },
];

export interface FluidSpec {
  system: string;
  specName: string;
  standard: string;
  operatingRange: string;
  intervalKm: string;
  notes: string;
}

export const FLUID_SPECS: FluidSpec[] = [
  {
    system: 'Motor Gasolina Moderno (GDI/Turbo)',
    specName: 'SAE 0W-20 / 5W-30 Sintético',
    standard: 'API SP / ILSAC GF-6A / ACEA C5',
    operatingRange: '90°C – 115°C · Presión 2.5–4.5 bar',
    intervalKm: '7,500 – 10,000 km',
    notes: 'Protección específica contra pre-encendido a baja velocidad (LSPI) y desgaste de cadena de distribución.',
  },
  {
    system: 'Motor Diésel con DPF',
    specName: 'SAE 5W-30 / 5W-40 Low SAPS',
    standard: 'ACEA C3 / API CK-4',
    operatingRange: '95°C – 120°C · Bajo contenido de cenizas',
    intervalKm: '10,000 – 15,000 km',
    notes: 'Imprescindible usar formulación Low-SAPS para no obstruir el filtro de partículas diésel (DPF).',
  },
  {
    system: 'Frenos Hidráulicos (ABS/ESP)',
    specName: 'DOT 4 / DOT 4 LV (Baja Viscosidad)',
    standard: 'FMVSS 116 · ISO 4925 Clase 6',
    operatingRange: 'Ebullición seco ≥ 230°C · húmedo ≥ 155°C',
    intervalKm: 'Cada 24 meses o 40,000 km',
    notes: 'Fluido higroscópico; purgar cuando la humedad supere el 3% para evitar vapor lock y corrosión en módulo ABS.',
  },
  {
    system: 'Transmisión Manual / Diferencial',
    specName: 'SAE 75W-85 (GL-4) / 75W-90 (GL-5)',
    standard: 'API GL-4 (sincronizadores) / GL-5 (hipoidal)',
    operatingRange: '70°C – 110°C',
    intervalKm: '60,000 – 80,000 km',
    notes: 'No usar aceite GL-5 con aditivos EP agresivos en cajas manuales con sincronizadores de bronce que requieran GL-4.',
  },
  {
    system: 'Sistema de Refrigeración',
    specName: 'Anticongelante OAT / HOAT 50/50',
    standard: 'ASTM D3306 · Libre de Silicatos/Fosfatos según OEM',
    operatingRange: '-37°C a +129°C (tapa 1.1–1.4 bar)',
    intervalKm: '80,000 km o 4 años',
    notes: 'Mezclar siempre con agua desmineralizada/destilada; comprobar pH y conductividad (< 0.3 V en refrigerante).',
  },
];

export interface MaintenanceMilestone {
  km: number;
  title: string;
  tasks: string[];
}

export const MAINTENANCE_SCHEDULE: MaintenanceMilestone[] = [
  {
    km: 10000,
    title: 'Servicio Menor y Seguridad Activa',
    tasks: [
      'Cambio de aceite sintético de motor y filtro OEM',
      'Inspección de espesor de balatas/pastillas (mínimo 3 mm) y discos',
      'Rotación de neumáticos, balanceo y ajuste de presiones en frío',
      'Prueba de estado de carga (SoC) y salud (SoH) de batería 12V',
    ],
  },
  {
    km: 30000,
    title: 'Servicio Intermedio y Respiración',
    tasks: [
      'Reemplazo de filtro de aire de motor y filtro de cabina (polen/carbón)',
      'Limpieza preventiva de cuerpo de aceleración y revisión de mangueras de vacío',
      'Medición de humedad en líquido de frenos y purga parcial si > 2.5%',
      'Inspección de rótulas, bujes de horquilla y cubrepolvos de flechas homocinéticas',
    ],
  },
  {
    km: 60000,
    title: 'Servicio Mayor de Tren Motriz',
    tasks: [
      'Cambio de bujías (Iridio/Platino según tabla) y revisión de bobinas',
      'Reemplazo completo de fluido de transmisión (ATF/MTF) y diferencial',
      'Purga completa de sistema de frenos DOT 4 LV y refrigerante OAT',
      'Inspección de banda serpentina, poleas tensoras y bomba de agua',
    ],
  },
  {
    km: 100000,
    title: 'Servicio Crítico de Distribución y Chasis',
    tasks: [
      'Sustitución de kit completo de correa de distribución / revisión de tensores de cadena',
      'Reemplazo preventivo de bomba de agua y termostato electrónico',
      'Prueba de amortiguadores, bases de suspensión y alineación 3D completa',
      'Limpieza ultrasónica y prueba de caudal de inyectores',
    ],
  },
];
