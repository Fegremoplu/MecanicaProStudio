export interface DtcRecord {
  code: string;
  system: 'Motor y Combustible' | 'Encendido' | 'Emisiones' | 'Sobrealimentación' | 'Transmisión' | 'Frenos ABS' | 'Red CAN / Eléctrico';
  severity: 'Alta' | 'Media' | 'Baja';
  title: string;
  description: string;
  symptoms: string[];
  rootCauses: string[];
  electricalSpec: string;
  procedure: string[];
  youtubeQuery: string;
}

export const DTC_DATABASE: DtcRecord[] = [
  {
    code: 'P0171',
    system: 'Motor y Combustible',
    severity: 'Media',
    title: 'Mezcla Demasiado Pobre (Banco 1)',
    description: 'La ECU detecta un exceso de oxígeno en los gases de escape; el ajuste de combustible a largo plazo (LTFT) supera +20% intentando compensar falta de gasolina o aire no medido.',
    symptoms: [
      'Ralentí inestable o fluctuante en caliente',
      'Pérdida de potencia al acelerar bajo carga',
      'Jaloneos o vacilación al pisar el acelerador',
    ],
    rootCauses: [
      'Fuga de vacío en mangueras de admisión, junta de múltiple o válvula PCV',
      'Sensor MAF sucio o fuera de calibración (lectura inferior a 2.2 g/s en ralentí)',
      'Baja presión de riel de combustible o filtro obstruido',
      'Inyectores parcialmente tapados o sensor O2 Banco 1 Sensor 1 lento',
    ],
    electricalSpec: 'MAF en ralentí: 2.0–4.5 g/s | Presión combustible: 3.5–4.0 bar (MPI) | STFT+LTFT ideal: ±8%',
    procedure: [
      'Conectar escáner y leer STFT/LTFT en ralentí y a 2,500 RPM (si LTFT baja a 2,500 RPM, es fuga de vacío).',
      'Realizar prueba de humo presurizado en el sistema de admisión y línea EVAP.',
      'Medir presión estática y dinámica en riel de combustible con manómetro.',
      'Inspeccionar señal del sensor MAF y limpiar con limpiador dieléctrico específico.',
    ],
    youtubeQuery: 'como diagnosticar codigo P0171 mezcla pobre prueba de humo mecanica automotriz',
  },
  {
    code: 'P0300',
    system: 'Encendido',
    severity: 'Alta',
    title: 'Fallo de Encendido Aleatorio / Múltiples Cilindros (Misfire)',
    description: 'El sensor CKP detecta desaceleraciones irregulares del cigüeñal en varios cilindros, indicando combustión incompleta con riesgo de daño térmico al catalizador.',
    symptoms: [
      'Luz Check Engine parpadeante bajo aceleración',
      'Vibración fuerte del motor en ralentí y marcha',
      'Olor a combustible sin quemar en el escape',
    ],
    rootCauses: [
      'Bujías desgastadas o con abertura de electrodo incorrecta / bobinas COP defectuosas',
      'Fuga de vacío masiva o falla en válvula EGR atascada abierta',
      'Baja presión de combustible o pérdida de compresión en cilindros adyacentes',
      'Desfase en cadena o correa de distribución',
    ],
    electricalSpec: 'Primario bobina: 0.5–1.5 Ω | Secundario: 6–12 kΩ | Compresión pareja: variación < 10% entre cilindros',
    procedure: [
      'Revisar contador de misfires por cilindro en datos en vivo del escáner.',
      'Verificar forma de onda primaria/secundaria de bobinas con osciloscopio y probar bujías.',
      'Medir compresión mecánica y fuga de cilindros (Leak-Down Test) si el fallo persiste.',
      'Comprobar correlación CKP/CMP con osciloscopio para descartar salto de distribución.',
    ],
    youtubeQuery: 'diagnostico falla P0300 misfire multiples cilindros osciloscopio mecanica',
  },
  {
    code: 'P0420',
    system: 'Emisiones',
    severity: 'Baja',
    title: 'Eficiencia del Sistema Catalítico por Debajo del Umbral (Banco 1)',
    description: 'El sensor de oxígeno posterior al catalizador (B1S2) oscila de forma similar al sensor primario (B1S1), demostrando pérdida de capacidad de almacenamiento de oxígeno.',
    symptoms: [
      'Rechazo en verificación de emisiones vehiculares',
      'Generalmente sin síntomas de manejo perceptibles salvo obstrucción interna',
    ],
    rootCauses: [
      'Catalizador degradado térmicamente o contaminado por aceite/refrigerante',
      'Fuga en el tubo de escape antes del sensor B1S2 (entrada falsa de O2)',
      'Sensor de oxígeno B1S1 o B1S2 fatigado con respuesta lenta',
    ],
    electricalSpec: 'B1S1: oscila 0.1–0.9 V rápido | B1S2 en caliente estable: 0.60–0.75 V | ΔT entrada/salida catalizador > 30°C',
    procedure: [
      'Graficar simultáneamente B1S1 y B1S2 a 2,000 RPM constantes en temperatura de operación.',
      'Medir temperatura de entrada vs salida del convertidor catalítico con pirómetro láser.',
      'Descartar fugas de escape en bridas y múltiple antes de reemplazar el catalizador.',
    ],
    youtubeQuery: 'codigo P0420 diagnostico catalizador sensores de oxigeno graficas',
  },
  {
    code: 'P0299',
    system: 'Sobrealimentación',
    severity: 'Alta',
    title: 'Condición de Baja Presión de Turbo / Sobrealimentación',
    description: 'La presión medida por el sensor MAP/Boost es significativamente inferior a la presión solicitada por la ECU durante carga sostenida.',
    symptoms: [
      'Modo de emergencia (Limp Mode) con corte de potencia',
      'Silbido agudo de fuga de aire presurizado al acelerar',
    ],
    rootCauses: [
      'Manguera de intercooler fisurada o abrazadera suelta',
      'Válvula de descarga (Diverter / Wastegate) atascada abierta o membrana rota',
      'Solenoide N75 / actuador electrónico de geometría variable defectuoso',
      'Desgaste radial/axial excesivo en eje de turbocompresor',
    ],
    electricalSpec: 'MAP en ralentí: 30–40 kPa | Bajo carga turbo: 160–240 kPa abs | Vacío en actuador: -0.6 bar constante',
    procedure: [
      'Inspeccionar circuito de admisión presurizada e intercooler con prueba de humo a 1.0 bar.',
      'Probar estanqueidad y recorrido mecánico de la varilla wastegate con bomba de vacío/presión.',
      'Verificar activación PWM del solenoide de control de boost con escáner bidireccional.',
    ],
    youtubeQuery: 'diagnostico codigo P0299 baja presion turbo wastegate intercooler',
  },
  {
    code: 'P0335',
    system: 'Encendido',
    severity: 'Alta',
    title: 'Mal Funcionamiento del Circuito del Sensor de Posición del Cigüeñal (CKP)',
    description: 'Pérdida de señal o sincronización irregular entre el sensor inductivo/Hall del cigüeñal y la rueda fónica.',
    symptoms: [
      'El motor da marcha pero no arranca o se apaga súbitamente en caliente',
      'Aguja del tacómetro cae a cero durante el fallo',
    ],
    rootCauses: [
      'Sensor CKP con bobina abierta en caliente (falla térmica)',
      'Entrehierro incorrecto, viruta metálica en punta magnética o diente dañado en reluctor',
      'Cableado rozado cerca del bloque o conector sulfatado',
    ],
    electricalSpec: 'Inductivo (2 pines): 400–1,200 Ω, señal AC 1–5 Vpp | Efecto Hall (3 pines): 5V/12V alim., onda cuadrada 0–5V',
    procedure: [
      'Comprobar alimentación y masa en el conector del sensor CKP (si es Hall).',
      'Capturar señal en arranque con osciloscopio verificando pulso limpio y hueco de diente faltante.',
      'Medir resistencia del bobinado en frío y aplicando calor controlado si es sensor inductivo.',
    ],
    youtubeQuery: 'como probar sensor CKP cigueñal con multimetro y osciloscopio',
  },
  {
    code: 'P0101',
    system: 'Motor y Combustible',
    severity: 'Media',
    title: 'Problema de Rango / Desempeño del Sensor de Flujo de Masa de Aire (MAF)',
    description: 'El flujo de aire reportado por el MAF no coincide con el cálculo teórico de carga según posición de mariposa (TPS), RPM y sensor MAP.',
    symptoms: [
      'Humo negro en escape por mezcla rica o falta de respuesta al acelerar',
      'Cambios bruscos en transmisión automática (usa carga calculada del MAF)',
    ],
    rootCauses: [
      'Hilo caliente contaminado por aceite de filtros deportivos o polvo',
      'Fuga de aire entre la caja del MAF y el cuerpo de aceleración',
      'Filtro de aire saturado o cuerpo de aceleración sucio',
    ],
    electricalSpec: 'Alimentación: 12V o 5V ref | Señal analógica: 0.7–1.2V ralentí hasta 4.2V plena carga | Frecuencia: 2–10 kHz',
    procedure: [
      'Comparar gramos/segundo en ralentí con regla empírica (aprox. igual a cilindrada en litros: motor 2.0L ≈ 2.0–2.6 g/s).',
      'Revisar ducto corrugado posterior al MAF en busca de grietas.',
      'Limpiar elemento sensor sin tocar físicamente el filamento y restablecer valores aprendidos.',
    ],
    youtubeQuery: 'diagnostico sensor MAF P0101 pruebas con multimetro y escaner',
  },
  {
    code: 'P0700',
    system: 'Transmisión',
    severity: 'Alta',
    title: 'Solicitud de Luz MIL desde el Módulo de Control de Transmisión (TCM)',
    description: 'Código informativo en la ECM indicando que el módulo TCM almacenó una falla específica de transmisión automática.',
    symptoms: [
      'Transmisión bloqueada en tercera o cuarta velocidad (modo protección)',
      'Golpes al acoplar Drive o Reversa',
    ],
    rootCauses: [
      'Falla en solenoides de cambio, sensor de velocidad de turbina (ISS) o salida (OSS)',
      'Nivel bajo o degradación severa del fluido ATF',
      'Fallo en conector mecatrónico o red CAN entre ECM y TCM',
    ],
    electricalSpec: 'Solenoides ON/OFF: 12–22 Ω | Solenoides lineales EPC: 3–6 Ω | Voltaje batería mínimo para TCM: 11.8 V',
    procedure: [
      'Escanear directamente el módulo TCM (Transmisión) para obtener los códigos reales P07xx específicos.',
      'Verificar nivel, color y olor del fluido ATF a temperatura especificada (35–45°C).',
      'Medir resistencia e integridad del arnés hacia el cuerpo de válvulas.',
    ],
    youtubeQuery: 'codigo P0700 falla transmision automatica diagnostico TCM solenoides',
  },
  {
    code: 'C0035',
    system: 'Frenos ABS',
    severity: 'Alta',
    title: 'Mal Funcionamiento en Circuito del Sensor de Velocidad Rueda Delantera Izquierda',
    description: 'El módulo ABS/ESP no recibe señal coherente de velocidad angular de la rueda delantera izquierda respecto a las otras tres ruedas.',
    symptoms: [
      'Testigo ABS, Control de Tracción y ESP encendidos en tablero',
      'Activación errática del pedal ABS a baja velocidad',
    ],
    rootCauses: [
      'Sensor WSS cortado o cable dañado por giro constante de la suspensión',
      'Anillo fónico o pista magnética del balero/masa sucia o dañada',
      'Juego axial excesivo en rodamiento de rueda',
    ],
    electricalSpec: 'Magnetorresistivo (activo): 12V ref, corriente modulada 7 mA / 14 mA | Inductivo: 800–1,600 Ω',
    procedure: [
      'Graficar las 4 velocidades de rueda en el escáner girando o rodando el vehículo a 15 km/h.',
      'Inspeccionar el cableado desde la mangueta hasta el paso de rueda.',
      'Comprobar juego del rodamiento de masa y limpiar pista magnética.',
    ],
    youtubeQuery: 'diagnostico sensor ABS C0035 pruebas con multimetro y escaner',
  },
  {
    code: 'U0100',
    system: 'Red CAN / Eléctrico',
    severity: 'Alta',
    title: 'Pérdida de Comunicación con ECM / PCM',
    description: 'Uno o más módulos en el bus CAN de alta velocidad (500 kbps) dejan de recibir tramas periódicas de la computadora principal de motor.',
    symptoms: [
      'No arranque o corte total en marcha',
      'Múltiples testigos encendidos en cuadro de instrumentos',
    ],
    rootCauses: [
      'Falta de alimentación principal o tierra de la ECM (relé principal / fusible)',
      'Cortocircuito entre CAN-H y CAN-L o derivación a masa/positivo',
      'Resistencia terminadora de 120 Ω abierta dentro de módulo nodo',
    ],
    electricalSpec: 'Resistencia bus CAN (batería desconectada): 60 Ω ± 3 Ω | Voltaje reposo: CAN-H ~2.6V, CAN-L ~2.4V',
    procedure: [
      'Con batería desconectada, medir resistencia entre pines 6 y 14 del conector OBD-II (debe marcar ~60 Ω).',
      'Verificar voltajes espejo de CAN High (2.5–3.5V) y CAN Low (1.5–2.5V) con osciloscopio.',
      'Comprobar todas las alimentaciones bajo carga y tierras de la ECM antes de condenar el módulo.',
    ],
    youtubeQuery: 'diagnostico red CAN bus codigo U0100 pines 6 y 14 osciloscopio',
  },
];

export interface DecodedObdResult {
  code: string;
  isValid: boolean;
  category: string;
  standardType: string;
  subsystem: string;
  matchedRecord: DtcRecord | null;
}

const SUBSYSTEM_MAP: Record<string, string> = {
  '0': 'Medición de Combustible, Aire y Control de Emisiones Auxiliares',
  '1': 'Medición de Combustible y Aire',
  '2': 'Medición de Combustible y Aire (Circuito de Inyectores)',
  '3': 'Sistema de Encendido o Fallo de Combustión (Misfire)',
  '4': 'Control Auxiliar de Emisiones (EGR, EVAP, Catalizador)',
  '5': 'Control de Velocidad del Vehículo y Ralentí (IAC, TPS)',
  '6': 'Circuitos de Salida de Computadora (ECM/PCM)',
  '7': 'Transmisión (TCM / Solenoides / Embrague)',
  '8': 'Transmisión y Tren Motriz Auxiliar',
  '9': 'Transmisión / Control de Actuadores',
  'A': 'Propulsión Híbrida / Alto Voltaje',
  'B': 'Propulsión Híbrida / Batería HV',
  'C': 'Propulsión Híbrida / Inversor',
};

export function decodeObdCode(rawInput: string): DecodedObdResult {
  const code = rawInput.trim().toUpperCase();
  const regex = /^([PCBU])([0-3])([0-9A-F])([0-9A-F]{2})$/;
  const match = code.match(regex);

  if (!match) {
    return {
      code,
      isValid: false,
      category: 'Formato inválido',
      standardType: 'Use formato OBD-II de 5 caracteres (ej. P0171, C0035, U0100)',
      subsystem: 'Desconocido',
      matchedRecord: null,
    };
  }

  const [, prefix, digit2, digit3] = match;

  const categoryMap: Record<string, string> = {
    P: 'Tren Motriz (Powertrain: Motor y Transmisión)',
    C: 'Chasis (ABS, ESP, Dirección Asistida, Suspensión)',
    B: 'Carrocería (Airbags SRS, Climatización, Confort)',
    U: 'Red de Comunicación (CAN Bus, LIN, FlexRay)',
  };

  const standardType =
    digit2 === '0' || digit2 === '2'
      ? 'Código Genérico Estandarizado SAE/ISO'
      : 'Código Específico del Fabricante (OEM)';

  const subsystem =
    prefix === 'P'
      ? SUBSYSTEM_MAP[digit3] ?? 'Subsistema de Tren Motriz'
      : `Subsistema de ${categoryMap[prefix].split(' ')[0]} (Grupo ${digit3})`;

  const matchedRecord = DTC_DATABASE.find((item) => item.code === code) ?? null;

  return {
    code,
    isValid: true,
    category: categoryMap[prefix],
    standardType,
    subsystem,
    matchedRecord,
  };
}
