export interface TutorialItem {
  id: string;
  title: string;
  category:
    | 'Motor y Distribución'
    | 'Diagnóstico OBD-II y Electrónica'
    | 'Frenos y Suspensión'
    | 'Transmisión y Embrague'
    | 'Ingeniería Termodinámica'
    | 'Mantenimiento Preventivo';
  level: 'Básico' | 'Intermedio' | 'Avanzado';
  duration: string;
  channelName: string;
  channelUrl: string;
  youtubeUrl: string;
  summary: string;
  toolsRequired: string[];
  keySteps: string[];
}

export interface FeaturedChannel {
  name: string;
  specialty: string;
  language: string;
  url: string;
}

export const FEATURED_YOUTUBE_CHANNELS: FeaturedChannel[] = [
  {
    name: 'Ángel Gaitán (GT Automoción)',
    specialty: 'Electromecánica avanzada, peritajes y osciloscopio en taller',
    language: 'Español',
    url: 'https://www.youtube.com/@angelgaitanoficial',
  },
  {
    name: 'PowerArt (Guille García Alfonsín)',
    specialty: 'Ingeniería de vehículos, chasis, motores y dinámica',
    language: 'Español',
    url: 'https://www.youtube.com/@GuilleGarciaAlfonsin',
  },
  {
    name: 'Garaje Hermético',
    specialty: 'Técnica mecánica de motores, cajas de cambio y mantenimiento',
    language: 'Español',
    url: 'https://www.youtube.com/@GarajeHermetico',
  },
  {
    name: 'Engineering Explained',
    specialty: 'Física aplicada, termodinámica, relaciones de marcha y frenado',
    language: 'Inglés (Subtítulos ES)',
    url: 'https://www.youtube.com/@EngineeringExplained',
  },
  {
    name: 'WeberAuto',
    specialty: 'Transmisiones automáticas, sistemas híbridos y alto voltaje EV',
    language: 'Inglés (Subtítulos ES)',
    url: 'https://www.youtube.com/@WeberAuto',
  },
  {
    name: 'ChrisFix',
    specialty: 'Reparaciones paso a paso con herramientas de taller accesibles',
    language: 'Inglés (Subtítulos ES)',
    url: 'https://www.youtube.com/@chrisfix',
  },
];

export const TUTORIALS_CATALOG: TutorialItem[] = [
  {
    id: 'tut-distribucion',
    title: 'Sincronización y Cambio de Correa o Cadena de Distribución',
    category: 'Motor y Distribución',
    level: 'Avanzado',
    duration: '28 min',
    channelName: 'Garaje Hermético / Talleres Especializados',
    channelUrl: 'https://www.youtube.com/@GarajeHermetico',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+cambiar+correa+de+distribucion+sincronizacion+motor+paso+a+paso',
    summary: 'Procedimiento técnico para bloquear cigüeñal y árboles de levas en PMS, ajustar tensión de poleas y verificar calado girando dos vueltas completas a mano.',
    toolsRequired: ['Kit de trabas OEM para árboles/cigüeñal', 'Torquímetro de 10–120 Nm', 'Llave de banda/tensores', 'Bomba de agua nueva'],
    keySteps: [
      'Posicionar cilindro #1 en Punto Muerto Superior (PMS) en carrera de compresión.',
      'Instalar herramientas de bloqueo en cigüeñal y árboles de levas antes de aflojar tensores.',
      'Sustituir correa/cadena, rodillos guía, tensor hidráulico y bomba de agua simultáneamente.',
      'Girar cigüeñal 720° en sentido horario a mano y validar que las marcas coincidan exactamente.',
    ],
  },
  {
    id: 'tut-culata',
    title: 'Torque de Culata, Medición de Planitud y Empaque',
    category: 'Motor y Distribución',
    level: 'Avanzado',
    duration: '34 min',
    channelName: 'Ingeniería y Mecánica Automotriz',
    channelUrl: 'https://www.youtube.com/@angelgaitanoficial',
    youtubeUrl: 'https://www.youtube.com/results?search_query=apriete+culata+torque+angular+medicion+planitud+mecanica+automotriz',
    summary: 'Uso de regla rectificada y galgas calibradas para detectar alabeo en cabeza de cilindros y aplicación correcta de apriete en etapas + giro angular.',
    toolsRequired: ['Regla rectificada de precisión', 'Juego de galgas (0.03–0.50 mm)', 'Torquímetro + goniómetro angular', 'Machuelo limpiador de roscas'],
    keySteps: [
      'Limpiar plano de bloque y culata sin dañar aluminio con lijas abrasivas gruesas.',
      'Medir alabeo en 6 direcciones (longitudinal, transversal y diagonales); límite típico ≤ 0.05 mm.',
      'Limpiar y secar barrenos roscados del bloque para evitar bloqueo hidráulico.',
      'Aplicar secuencia espiral desde el centro hacia afuera en pasos progresivos + ángulos.',
    ],
  },
  {
    id: 'tut-osciloscopio',
    title: 'Diagnóstico con Osciloscopio: Sensores CKP, CMP y Red CAN',
    category: 'Diagnóstico OBD-II y Electrónica',
    level: 'Avanzado',
    duration: '24 min',
    channelName: 'Ángel Gaitán (GT Automoción)',
    channelUrl: 'https://www.youtube.com/@angelgaitanoficial',
    youtubeUrl: 'https://www.youtube.com/@angelgaitanoficial/search?query=osciloscopio',
    summary: 'Interpretación de formas de onda en tiempo real para verificar sincronización electrónica entre cigüeñal/levas y tramas diferenciales en bus CAN.',
    toolsRequired: ['Osciloscopio automotriz de 2 o 4 canales', 'Puntas back-probe sin perforar aislante', 'Multímetro True-RMS'],
    keySteps: [
      'Conectar pinza de masa en negativo de batería o masa limpia de motor.',
      'Insertar agujas back-probe por la parte trasera del conector sin dañar sellos herméticos.',
      'Capturar simultáneamente CKP (Canal A) y CMP (Canal B) en ralentí para validar fase.',
      'Verificar simetría CAN-H / CAN-L (2.5V ± 1.0V) y resistencia total de 60 Ω.',
    ],
  },
  {
    id: 'tut-obd2-fueltrim',
    title: 'Interpretación de Fuel Trims (STFT/LTFT) y Fugas de Vacío',
    category: 'Diagnóstico OBD-II y Electrónica',
    level: 'Intermedio',
    duration: '19 min',
    channelName: 'Diagnóstico Electrónico Automotriz',
    channelUrl: 'https://www.youtube.com/@chrisfix',
    youtubeUrl: 'https://www.youtube.com/results?search_query=fuel+trims+STFT+LTFT+diagnostico+P0171+prueba+de+humo',
    summary: 'Cómo diferenciar una falla de entrega de combustible frente a una entrada de aire no medido utilizando ajustes de combustible y máquina de humo.',
    toolsRequired: ['Escáner OBD-II con gráficas en vivo', 'Máquina generadora de humo', 'Manómetro de presión de combustible'],
    keySteps: [
      'Observar LTFT + STFT en ralentí: valores > +15% indican mezcla pobre.',
      'Acelerar a 2,500 RPM constantes: si el ajuste baja hacia 0%, confirma fuga de vacío.',
      'Si el ajuste empeora a altas RPM, revisar caudal de bomba de combustible o sensor MAF.',
    ],
  },
  {
    id: 'tut-frenos-abs',
    title: 'Servicio Profesional de Frenos, Medición de Alabeo y Purga ABS',
    category: 'Frenos y Suspensión',
    level: 'Intermedio',
    duration: '21 min',
    channelName: 'ChrisFix',
    channelUrl: 'https://www.youtube.com/@chrisfix',
    youtubeUrl: 'https://www.youtube.com/results?search_query=cambio+discos+pastillas+freno+reloj+comparador+purga+ABS',
    summary: 'Control de alabeo axial de disco con reloj comparador, lubricación de pernos guía con grasa de silicona y purga electrónica de módulo ABS.',
    toolsRequired: ['Reloj comparador con base magnética', 'Micrómetro para discos', 'Grasa cerámica/silicona para pernos', 'Purgador a presión + escáner'],
    keySteps: [
      'Medir espesor mínimo de disco contra grabado de fábrica (Minimum Thickness).',
      'Medir alabeo lateral en maza y disco instalado (tolerancia ≤ 0.05 mm).',
      'Limpiar óxido en superficie de apoyo de maza antes de montar disco nuevo.',
      'Purgar de la rueda más lejana a la más cercana al cilindro maestro usando DOT 4 fresco.',
    ],
  },
  {
    id: 'tut-suspension-alineacion',
    title: 'Geometría de Suspensión: Camber, Caster, Convergencia y Rebote',
    category: 'Frenos y Suspensión',
    level: 'Intermedio',
    duration: '17 min',
    channelName: 'PowerArt (Guille García Alfonsín)',
    channelUrl: 'https://www.youtube.com/@GuilleGarciaAlfonsin',
    youtubeUrl: 'https://www.youtube.com/@GuilleGarciaAlfonsin/search?query=suspension',
    summary: 'Análisis ingenieril de cómo los ángulos de caída, avance y divergencia afectan el desgaste de neumáticos, estabilidad direccional y agarre en curva.',
    toolsRequired: ['Inclinómetro digital / equipo alineador', 'Palanca de inspección de bujes', 'Torquímetro de chasis'],
    keySteps: [
      'Inspeccionar juego en rótulas, terminales de dirección y bujes de horquilla antes de alinear.',
      'Ajustar torque de bujes de hule siempre con la suspensión cargada a altura de manejo.',
      'Equilibrar convergencia (Toe) y caída (Camber) conforme a uso urbano o deportivo.',
    ],
  },
  {
    id: 'tut-transmision-embrague',
    title: 'Funcionamiento y Servicio de Transmisiones Automáticas, CVT y Doble Embrague',
    category: 'Transmisión y Embrague',
    level: 'Avanzado',
    duration: '32 min',
    channelName: 'WeberAuto',
    channelUrl: 'https://www.youtube.com/@WeberAuto',
    youtubeUrl: 'https://www.youtube.com/@WeberAuto/search?query=transmission',
    summary: 'Despiece técnico de trenes epicicloidales, convertidor de par, cuerpo de válvulas mecatrónico y ajuste térmico de nivel ATF.',
    toolsRequired: ['Escáner con lectura de temperatura ATF', 'Bomba de llenado de transmisión', 'Llaves dinamométricas de precisión'],
    keySteps: [
      'Drenar fluido en tibio e inspeccionar partículas metálicas en los imanes del cárter.',
      'Reemplazar filtro interno y junta de cárter torqueando pernos en cruz.',
      'Ajustar nivel exacto por rebose únicamente dentro de la ventana térmica OEM (ej. 35–45°C).',
    ],
  },
  {
    id: 'tut-termodinamica-otto',
    title: 'Termodinámica de Motores: Relación de Compresión, BMEP y Ciclo Otto/Atkinson',
    category: 'Ingeniería Termodinámica',
    level: 'Avanzado',
    duration: '16 min',
    channelName: 'Engineering Explained',
    channelUrl: 'https://www.youtube.com/@EngineeringExplained',
    youtubeUrl: 'https://www.youtube.com/@EngineeringExplained/search?query=compression+ratio+engine',
    summary: 'Fundamentos matemáticos de eficiencia térmica, detonación (knock), curva de par vs potencia y el cruce matemático en 5,252 RPM.',
    toolsRequired: ['Calculadora termodinámica (módulo 1 de esta app)', 'Curvas de dinamómetro', 'Tabla de octanaje RON/AKI'],
    keySteps: [
      'Relacionar la relación de compresión estática vs dinámica según cierre de válvula de admisión.',
      'Evaluar la Presión Media Efectiva (BMEP) para comparar eficiencia volumétrica real.',
      'Analizar velocidad media de pistón para definir límite seguro de RPM en diseño.',
    ],
  },
  {
    id: 'tut-vehiculos-hibridos',
    title: 'Arquitectura de Vehículos Híbridos y Seguridad en Alto Voltaje (HV)',
    category: 'Diagnóstico OBD-II y Electrónica',
    level: 'Avanzado',
    duration: '26 min',
    channelName: 'WeberAuto',
    channelUrl: 'https://www.youtube.com/@WeberAuto',
    youtubeUrl: 'https://www.youtube.com/@WeberAuto/search?query=high+voltage+safety',
    summary: 'Protocolo de desenergización de baterías HV (400V–800V), uso de guantes dieléctricos Clase 0 (1,000V) y comprobación de voltaje cero.',
    toolsRequired: ['Guantes dieléctricos Clase 0 verificados', 'Multímetro CAT III 1000V', 'Tapete aislante y candado LOTO'],
    keySteps: [
      'Retirar llave inteligente a más de 5 metros y desconectar batería auxiliar de 12V.',
      'Extraer Service Plug naranja con equipo EPP completo y esperar 10 minutos descarga de capacitores.',
      'Realizar prueba Vivo-Muerto-Vivo con multímetro CAT III en bornes de inversor antes de intervenir.',
    ],
  },
  {
    id: 'tut-mantenimiento-bateria',
    title: 'Prueba de Batería, Alternador y Caídas de Tensión en Arranque',
    category: 'Mantenimiento Preventivo',
    level: 'Básico',
    duration: '14 min',
    channelName: 'Garaje Hermético',
    channelUrl: 'https://www.youtube.com/@GarajeHermetico',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+probar+bateria+alternador+caida+de+tension+multimetro',
    summary: 'Detección de consumos parásitos, medición de caída de voltaje en cable positivo de marcha y comprobación de rizo AC en diodos de alternador.',
    toolsRequired: ['Multímetro digital + pinza amperimétrica DC', 'Probador de conductancia de batería', 'Cepillo para bornes'],
    keySteps: [
      'Medir voltaje en reposo (12.6V = 100% carga; < 12.2V requiere recarga o prueba de carga).',
      'Verificar que el voltaje no caiga por debajo de 9.8V durante el arranque.',
      'Con motor encendido y luces altas, confirmar carga entre 13.8V y 14.5V con rizo AC < 0.1V.',
    ],
  },
];
