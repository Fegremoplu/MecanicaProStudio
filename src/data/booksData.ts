export type BookCategory =
  | 'Motores y Termodinámica'
  | 'Diseño Mecánico'
  | 'Dinámica Vehicular y Frenos'
  | 'Electrónica y Diagnosis'
  | 'Manuales de Taller';

export type TargetAppModule =
  | 'motor'
  | 'transmision'
  | 'diagnostico'
  | 'especificaciones';

export interface EngineeringBook {
  id: string;
  title: string;
  authors: string;
  authorCredentials: string;
  publisherAndEdition: string;
  year: string;
  language: 'Español' | 'Inglés (Estándar Internacional)';
  category: BookCategory;
  relatedModule: TargetAppModule;
  relatedModuleLabel: string;
  summary: string;
  technicalExcerptTitle: string;
  technicalExcerpt: string[];
  keyFormulaOrRule: string;
  primaryBookUrl: string;
  primaryBookLabel: string;
  secondaryRefUrl: string;
  secondaryRefLabel: string;
}

export const ENGINEERING_BOOKS: EngineeringBook[] = [
  {
    id: 'heywood-ice',
    title: 'Internal Combustion Engine Fundamentals (Fundamentos de Motores de Combustión Interna)',
    authors: 'Dr. John B. Heywood',
    authorCredentials: 'Profesor Emérito de Ingeniería Mecánica en el MIT y Director del Sloan Automotive Laboratory (más de 45 años de investigación en combustión)',
    publisherAndEdition: 'McGraw-Hill Education · 2ª Edición',
    year: '2018',
    language: 'Inglés (Estándar Internacional)',
    category: 'Motores y Termodinámica',
    relatedModule: 'motor',
    relatedModuleLabel: 'Ir a Motores y Dinamómetro',
    summary:
      'Obra de referencia mundial en diseño y análisis termodinámico de motores Otto y Diésel. Explica el flujo de gases, eficiencia volumétrica, formación de mezcla, combustión y presiones medias efectivas.',
    technicalExcerptTitle: 'Síntesis Técnica: Presión Media Efectiva (BMEP) y Velocidad Media del Pistón',
    technicalExcerpt: [
      'Para comparar motores de distinta cilindrada y número de cilindros de forma objetiva, Heywood establece la Presión Media Efectiva al Freno (BMEP): la presión teórica constante que, actuando sobre el pistón durante la carrera de expansión, produciría el mismo trabajo neto por ciclo.',
      'En motores atmosféricos modernos de 4 válvulas por cilindro, la BMEP máxima oscila entre 11 y 13.5 bar; en motores turbocargados de inyección directa supera fácilmente los 20–26 bar. Paralelamente, la velocidad media del pistón (2·Carrera·RPM / 60) delimita el régimen máximo seguro debido a las pérdidas por fricción y esfuerzos inerciales en biela, situándose el límite industrial continuo alrededor de 20–22 m/s.',
    ],
    keyFormulaOrRule: 'Par Motor (Nm) = (BMEP [bar] · Desplazamiento [L] · 100) / (4π)  |  Vp = 2 · L · N / 60',
    primaryBookUrl: 'https://books.google.com/books?q=Internal+Combustion+Engine+Fundamentals+John+Heywood',
    primaryBookLabel: 'Consultar en Google Books',
    secondaryRefUrl: 'https://ocw.mit.edu/search/?q=internal+combustion+engines',
    secondaryRefLabel: 'Cursos MIT OpenCourseWare',
  },
  {
    id: 'bosch-handbook',
    title: 'Bosch Automotive Handbook (Manual de la Técnica del Automóvil)',
    authors: 'Robert Bosch GmbH (Equipo de Ingeniería Automotriz)',
    authorCredentials: 'Compendio técnico redactado por especialistas e ingenieros de desarrollo de sistemas Bosch en Alemania',
    publisherAndEdition: 'Wiley / Robert Bosch GmbH · 11ª Edición',
    year: '2022',
    language: 'Inglés (Estándar Internacional)',
    category: 'Manuales de Taller',
    relatedModule: 'diagnostico',
    relatedModuleLabel: 'Ir a Diagnóstico OBD-II',
    summary:
      'Referencia enciclopédica indispensable en ingeniería automotriz y diagnosis electrónica. Cubre desde física vehicular y materiales hasta gestión electrónica de motor, sensores, buses CAN, frenos ABS/ESP y propulsión eléctrica.',
    technicalExcerptTitle: 'Síntesis Técnica: Diagnóstico de Red CAN Bus y Gestión de Mezcla Estequiométrica',
    technicalExcerpt: [
      'La arquitectura CAN de alta velocidad (ISO 11898-2, 500 kbps) opera mediante señalización diferencial entre las líneas CAN-High y CAN-Low con dos resistencias terminadoras de 120 Ω en paralelo situadas en los nodos extremos, resultando en una impedancia total nominal de 60 Ω medida entre los pines 6 y 14 del conector OBD-II.',
      'En control de inyección electrónica, el factor lambda (λ = relación aire/combustible real ÷ 14.7 para gasolina) gobierna el lazo cerrado mediante la sonda de oxígeno y las correcciones STFT/LTFT. Desviaciones sostenidas superiores a ±20% disparan códigos como P0171 o P0172 para proteger el convertidor catalítico.',
    ],
    keyFormulaOrRule: 'R_total CAN = (120 Ω || 120 Ω) = 60 Ω ± 3 Ω  |  λ = 1.00 (14.7 kg aire : 1 kg gasolina)',
    primaryBookUrl: 'https://books.google.com/books?q=Bosch+Automotive+Handbook',
    primaryBookLabel: 'Consultar en Google Books',
    secondaryRefUrl: 'https://www.sae.org/search/?qt=Bosch+Automotive+Handbook',
    secondaryRefLabel: 'Ficha Técnica SAE',
  },
  {
    id: 'shigley-design',
    title: "Shigley's Mechanical Engineering Design (Diseño en Ingeniería Mecánica de Shigley)",
    authors: 'Joseph E. Shigley · Richard G. Budynas · J. Keith Nisbett',
    authorCredentials: 'Catedráticos eméritos de Diseño Mecánico y Mecánica de Materiales (Univ. de Michigan, RIT y Missouri S&T)',
    publisherAndEdition: 'McGraw-Hill Education · 11ª Edición',
    year: '2020',
    language: 'Inglés (Estándar Internacional)',
    category: 'Diseño Mecánico',
    relatedModule: 'especificaciones',
    relatedModuleLabel: 'Ir a Pares de Apriete',
    summary:
      'El estándar académico y profesional para el diseño de elementos de máquinas: análisis de esfuerzos, fatiga de ejes, engranajes, rodamientos, resortes y uniones atornilladas con precarga controlada.',
    technicalExcerptTitle: 'Síntesis Técnica: Precarga Axial y Factor de Tuerca K en Uniones Atornilladas',
    technicalExcerpt: [
      'Shigley demuestra que el 85% al 90% del par aplicado con un torquímetro se consume venciendo la fricción bajo la cabeza del perno y entre los filetes de la rosca; solo del 10% al 15% genera realmente tensión axial (precarga) que mantiene unidas las piezas.',
      'Por ello, la condición de lubricación altera drásticamente el par requerido: en pernos métricos ISO 898-1 (clases 8.8, 10.9 y 12.9), aplicar aceite o pasta antigripante reduce el coeficiente K de ~0.20 (seco) a ~0.12–0.15. Si se aplica el torque de perno seco sobre una rosca lubricada, la tensión axial puede superar el límite elástico y fracturar el perno.',
    ],
    keyFormulaOrRule: 'T = K · d · Fi  |  Fi ≈ 0.75 · At · Sp (uniones reutilizables)',
    primaryBookUrl: 'https://books.google.com/books?q=Shigley+Mechanical+Engineering+Design',
    primaryBookLabel: 'Consultar en Google Books',
    secondaryRefUrl: 'https://openlibrary.org/search?q=Shigley+Mechanical+Engineering+Design',
    secondaryRefLabel: 'Registro OpenLibrary',
  },
  {
    id: 'cengel-thermo',
    title: 'Termodinámica (Thermodynamics: An Engineering Approach)',
    authors: 'Dr. Yunus A. Çengel · Dr. Michael A. Boles',
    authorCredentials: 'Profesores de Ingeniería Mecánica en la Universidad de Nevada, Reno y NC State University, referentes globales en enseñanza térmica',
    publisherAndEdition: 'McGraw-Hill Interamericana · 9ª Edición en Español',
    year: '2019',
    language: 'Español',
    category: 'Motores y Termodinámica',
    relatedModule: 'motor',
    relatedModuleLabel: 'Ir a Motores y Dinamómetro',
    summary:
      'Texto fundamental en español para dominar la Primera y Segunda Ley de la Termodinámica, análisis de ciclos de potencia de gas (Otto, Diésel, Dual), transferencia de calor y eficiencia energética.',
    technicalExcerptTitle: 'Síntesis Técnica: Eficiencia Térmica del Ciclo Otto Estándar de Aire',
    technicalExcerpt: [
      'En el análisis idealizado de Çengel y Boles, la eficiencia térmica del ciclo Otto depende exclusivamente de la relación de compresión volumétrica (r = V_máx / V_mín) y de la relación de calores específicos del fluido de trabajo (k = cp / cv).',
      'Elevar la relación de compresión de 8:1 a 11:1 incrementa de manera significativa el rendimiento térmico del motor; sin embargo, en motores de encendido por chispa, el aumento paralelo de la temperatura de fin de compresión limita el diseño para evitar la autoignición prematura o detonación (knock), lo que motiva el uso de inyección directa, intercoolers y combustibles de mayor octanaje.',
    ],
    keyFormulaOrRule: 'η_Otto = 1 - 1 / r^(k - 1)  |  k ≈ 1.34 (mezcla aire-combustible real)',
    primaryBookUrl: 'https://books.google.com/books?q=Termodinamica+Yunus+Cengel',
    primaryBookLabel: 'Consultar en Google Books',
    secondaryRefUrl: 'https://openlibrary.org/search?q=Termodinamica+Cengel',
    secondaryRefLabel: 'Registro OpenLibrary',
  },
  {
    id: 'gillespie-dynamics',
    title: 'Fundamentals of Vehicle Dynamics (Fundamentos de Dinámica Vehicular)',
    authors: 'Dr. Thomas D. Gillespie',
    authorCredentials: 'SAE Fellow, Investigador Principal en UMTRI (Univ. of Michigan Transportation Research Institute) y consultor de chasis',
    publisherAndEdition: 'SAE International · Edición Revisada',
    year: '2021',
    language: 'Inglés (Estándar Internacional)',
    category: 'Dinámica Vehicular y Frenos',
    relatedModule: 'transmision',
    relatedModuleLabel: 'Ir a Transmisión y Frenado',
    summary:
      'Referencia clásica de la Sociedad de Ingenieros Automotrices (SAE) sobre aceleración limitada por tracción o potencia, aerodinámica, física del neumático, frenado y estabilidad en curva.',
    technicalExcerptTitle: 'Síntesis Técnica: Dinámica Longitudinal de Frenado y Transferencia de Carga',
    technicalExcerpt: [
      'Durante una frenada de emergencia, la desaceleración máxima queda acotada por el coeficiente de fricción neumático-calzada (μ) y la componente gravitacional de la pendiente de la vía. En descenso, una pendiente negativa resta capacidad neta de frenado y eleva drásticamente la energía cinética que deben disipar los discos.',
      'Gillespie modela también la transferencia dinámica de peso hacia el eje delantero proporcional a la altura del centro de gravedad y la batalla del vehículo, razón física por la cual los frenos delanteros absorben entre el 65% y el 80% de la potencia térmica pico durante la detención.',
    ],
    keyFormulaOrRule: 'a_frenado = g · (μ · cos θ + sin θ)  |  d_freno = V² / (2 · a_frenado)',
    primaryBookUrl: 'https://www.sae.org/search/?qt=Fundamentals+of+Vehicle+Dynamics+Gillespie',
    primaryBookLabel: 'Catálogo Oficial SAE',
    secondaryRefUrl: 'https://books.google.com/books?q=Fundamentals+of+Vehicle+Dynamics+Thomas+Gillespie',
    secondaryRefLabel: 'Consultar en Google Books',
  },
  {
    id: 'arias-paz-manual',
    title: 'Manual de Automóviles',
    authors: 'Ing. Manuel Arias-Paz',
    authorCredentials: 'Ingeniero y Coronel de Ingenieros, fundador de la Escuela de Automovilismo de Madrid; autor técnico de referencia en español durante décadas',
    publisherAndEdition: 'Editorial Dossat / CIE Inversiones · 57ª Edición',
    year: '2017',
    language: 'Español',
    category: 'Manuales de Taller',
    relatedModule: 'especificaciones',
    relatedModuleLabel: 'Ir a Pares de Apriete',
    summary:
      'Conocido históricamente en el mundo hispanohablante como el manual clásico por excelencia de la mecánica automotriz práctica. Explica con claridad visual motores, distribución, embragues, cajas de cambio, diferenciales y frenos.',
    technicalExcerptTitle: 'Síntesis Técnica: Puesta a Punto de Distribución, Embrague y Cajas de Cambio',
    technicalExcerpt: [
      'Arias-Paz destaca que la sincronización exacta entre el cigüeñal y el árbol de levas (relación 2:1 en motores de 4 tiempos) determina el diagrama real de distribución y el cruce de válvulas. Un desfase de un solo diente en la correa o cadena altera el llenado volumétrico y puede provocar colisión entre pistón y válvulas en motores de interferencia.',
      'Respecto a la transmisión, explica cómo las relaciones de desmultiplicación escalonadas multiplican el par motor en primera velocidad para vencer la inercia inicial y permiten reducir el régimen de giro en marchas largas (overdrive < 1.00:1) para optimizar el consumo específico de combustible.',
    ],
    keyFormulaOrRule: 'Relación árbol/cigüeñal = 1 : 2 (4T)  |  Par rueda = Par motor · i_caja · i_grupo · η',
    primaryBookUrl: 'https://books.google.com/books?q=Manual+de+Automoviles+Arias+Paz',
    primaryBookLabel: 'Consultar en Google Books',
    secondaryRefUrl: 'https://openlibrary.org/search?q=Manual+de+Automoviles+Arias+Paz',
    secondaryRefLabel: 'Registro OpenLibrary',
  },
  {
    id: 'denton-electrical',
    title: 'Automobile Electrical and Electronic Systems (Sistemas Eléctricos y Electrónicos del Automóvil)',
    authors: 'Tom Denton',
    authorCredentials: 'Miembro Fellow del IMI (Institute of the Motor Industry) y formador internacional en electromecánica y vehículos híbridos/EV',
    publisherAndEdition: 'Routledge / Taylor & Francis · 5ª Edición',
    year: '2018',
    language: 'Inglés (Estándar Internacional)',
    category: 'Electrónica y Diagnosis',
    relatedModule: 'diagnostico',
    relatedModuleLabel: 'Ir a Diagnóstico OBD-II',
    summary:
      'Guía práctica de diagnóstico eléctrico automotriz: baterías AGM/EFB, alternadores controlados por ECU, análisis de caídas de tensión, formas de onda en osciloscopio, redes multiplexadas y alta tensión EV.',
    technicalExcerptTitle: 'Síntesis Técnica: Diagnóstico por Caída de Tensión Bajo Carga Real',
    technicalExcerpt: [
      'Denton subraya que medir continuidad con un óhmetro en un circuito desconectado puede engañar al técnico: un único hilo sano de cobre puede marcar 0.2 Ω en vacío pero colapsar bajo 20 A de corriente real.',
      'La prueba definitiva es la medición dinámica de caída de tensión en milivoltios con el circuito operando bajo carga. En circuitos críticos de 12V (alimentación de ECM, bombas de combustible, sensores o iluminación), la pérdida total entre ida y retorno a masa nunca debe superar el 3% (~0.38 V) para asegurar un funcionamiento estable.',
    ],
    keyFormulaOrRule: 'ΔV = I · (ρ · 2L / A)  |  Límite recomendado en arnés 12V: ≤ 3% (≤ 0.38 V)',
    primaryBookUrl: 'https://books.google.com/books?q=Automobile+Electrical+and+Electronic+Systems+Tom+Denton',
    primaryBookLabel: 'Consultar en Google Books',
    secondaryRefUrl: 'https://openlibrary.org/search?q=Tom+Denton+Automobile+Electrical',
    secondaryRefLabel: 'Registro OpenLibrary',
  },
  {
    id: 'halderman-tech',
    title: 'Automotive Technology: Principles, Diagnosis, and Service',
    authors: 'James D. Halderman',
    authorCredentials: 'Master Automotive Technician certificado ASE, exjefe de departamento automotriz y autor de más de 18 textos técnicos',
    publisherAndEdition: 'Pearson Education · 7ª Edición',
    year: '2023',
    language: 'Inglés (Estándar Internacional)',
    category: 'Manuales de Taller',
    relatedModule: 'diagnostico',
    relatedModuleLabel: 'Ir a Diagnóstico OBD-II',
    summary:
      'Texto integral alineado a estándares de certificación ASE. Combina teoría de funcionamiento con árboles lógicos de diagnóstico para motor, frenos ABS, climatización, transmisión y servicio preventivo.',
    technicalExcerptTitle: 'Síntesis Técnica: Metodología de Diagnóstico en 8 Pasos y Servicio Preventivo',
    technicalExcerpt: [
      'Halderman formaliza el diagnóstico profesional evitando el cambio innecesario de piezas: verificar la queja del cliente, inspeccionar visualmente fluidos y conectores, extraer códigos DTC y datos congelados (Freeze Frame), aislar la causa raíz mediante pruebas eléctricas o mecánicas y validar la reparación en prueba dinámica.',
      'En fluidos de freno DOT 3 y DOT 4, advierte sobre su naturaleza higroscópica: al absorber humedad atmosférica con el tiempo, el punto de ebullición cae drásticamente, favoreciendo la ebullición por vapor (vapor lock) durante frenadas prolongadas y la corrosión interna de las válvulas del modulador ABS.',
    ],
    keyFormulaOrRule: 'DOT 4 Seco ≥ 230°C · Húmedo ≥ 155°C  |  Alabeo máx. típico disco freno: ≤ 0.05 mm',
    primaryBookUrl: 'https://books.google.com/books?q=Automotive+Technology+Principles+Diagnosis+Service+Halderman',
    primaryBookLabel: 'Consultar en Google Books',
    secondaryRefUrl: 'https://openlibrary.org/search?q=James+Halderman+Automotive+Technology',
    secondaryRefLabel: 'Registro OpenLibrary',
  },
];

export function filterEngineeringBooks(
  books: EngineeringBook[],
  query: string,
  category: string
): EngineeringBook[] {
  const q = query.trim().toLowerCase();
  return books.filter((book) => {
    const matchCat = category === 'Todas' || book.category === category;
    if (!matchCat) return false;
    if (!q) return true;
    return (
      book.title.toLowerCase().includes(q) ||
      book.authors.toLowerCase().includes(q) ||
      book.authorCredentials.toLowerCase().includes(q) ||
      book.summary.toLowerCase().includes(q) ||
      book.technicalExcerpt.some((p) => p.toLowerCase().includes(q)) ||
      book.category.toLowerCase().includes(q)
    );
  });
}
