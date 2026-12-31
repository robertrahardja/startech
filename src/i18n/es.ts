import type { Messages } from "./en";

/**
 * Spanish.
 *
 * Uses "usted" throughout — a first approach to a company decision-maker takes
 * the formal register, and "tú" would read as presumptuous in a B2B context.
 * Neutral vocabulary rather than regional: "software" and "empresa" over the
 * Iberian-specific alternatives, since the audience spans Spain and Latin
 * America.
 *
 * Reviewed for fluency and claims on 9 Nov 2026 (AI review); a native speaker's pass is still welcome.
 */
export const es: Messages = {
  nav: {
    make: "Qué hacemos",
    work: "Proyectos",
    suite: "StarTech Suite",
    sites: "StarTech Sites",
    marketing: "Marketing digital",
    grants: "Subvenciones",
    custom: "A medida",
    "3d": "3D",
    all3d: "Ver todo el 3D",
    animation: "Animación",
    bookPreview: "Reservar una vista previa",
    solutions: "Soluciones",
    industries: "Sectores",
    contact: "Contacto",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    language: "Idioma",
    theme: "Tema",
    themeLight: "Claro",
    themeDark: "Oscuro",
    themeSystem: "Según el dispositivo",
    ask: "Consúltenos",
  },

  // The tagline beside the logo in the menu and the footer.
  brand: {
    tagline: "Software a medida, sitios web, 3D y películas, adaptados a su forma de trabajar.",
  },

  // Shown above a page whose content is written in English only so far.
  englishOnly: {
    note: "Por ahora, esta página solo está disponible en inglés.",
  },

  work: {
    eyebrow: "Proyectos seleccionados",
    title: "Dos sistemas para clientes y un desarrollo interno.",
    sub: "Contados como los contaría el dueño del negocio: qué hacía realmente la empresa antes y qué salió mal por el camino. El tercero es un desarrollo interno, probado pero no implantado.",
    before: "Antes",
    built: "Lo que desarrollamos",
    result: "Resultado",
    details: "Detalles",
    demosLine:
      "¿Prefiere ver algo funcionando en lugar de leer sobre ello? {count} demos funcionales se ejecutan en su navegador con datos de ejemplo.",
    demosLink: "Probar las demos",
    disclaimer:
      "Omitimos el nombre del cliente cuando el proyecto está sujeto a confidencialidad. Las cifras proceden de los propios sistemas y podemos revisarlas en detalle en una llamada.",
    cases: [
      {
        sector: "Comercio internacional",
        market: "Japón",
        title: "Un exportador de vehículos que funcionaba con hojas de cálculo y WhatsApp",
        before:
          "El inventario en Airtable, los pagos conciliados a mano en Excel y las conversaciones con clientes dispersas en WhatsApp. Un proveedor externo en el extranjero les había entregado un CRM que el equipo no lograba usar, así que solo les servía para mostrar los vehículos.",
        built:
          "Una reconstrucción completa de la operación: inventario, CRM con permisos por rol, generación de facturas proforma y comerciales, instrucciones de embarque, importación de extractos bancarios y asignación de pagos en dos niveles.",
        metric: { figure: "2", caption: "errores que hacían perder dinero, detectados antes del lanzamiento" },
        detail: [
          "Al volver a importar un extracto bancario, los cobros se duplicaban sin ningún aviso: la mayoría de los bancos japoneses no emite un identificador de transferencia, así que la clave para detectar duplicados nunca se rellenaba. Se sustituyó por una clave determinista derivada del contenido.",
          "La ficha de cliente mostraba a cada vendedor los ingresos totales de toda la empresa. Se detectó en pruebas, se corrigió y se verificó con dos vendedores sobre un mismo cliente.",
          "Cinco roles, cada uno con sus propios permisos: administrador, gerente, vendedor, contador fiscal y cliente.",
        ],
      },
      {
        sector: "Implantación de IA",
        market: "Singapur",
        title: "Un copiloto de IA que responde a partir de los documentos de la propia empresa",
        before:
          "Un chatbot genérico no le sirve de nada a un profesional de una pyme: no sabe nada de su puesto, de su sector ni de lo que su organización ya ha decidido.",
        built:
          "Un copiloto con cuatro modos de razonamiento, contexto organizativo por capas (sector, organización, puesto, persona), búsqueda en los documentos que sube el propio cliente y coordinación directa entre departamentos.",
        metric: { figure: "2026", caption: "entregado al cliente; el proyecto concluyó ese año" },
        detail: [
          "Enrutamiento entre varios modelos mediante una capa de abstracción: a petición del cliente, el modelo predeterminado se cambió de un proveedor a otro sin tocar el código del producto.",
          "Transcripción de voz a texto de las reuniones, con los puntos de acción convertidos en tareas.",
          "Construido sobre Cloudflare Workers con D1, KV, R2 y Vectorize.",
        ],
      },
      {
        sector: "Desarrollo interno",
        market: "Probado, no implantado",
        title: "Un ERP que desarrollamos internamente para demostrar cómo probamos",
        before:
          "El software que calcula importes luce fácilmente en una demo, pero cuesta confiar en él: casi siempre se verifica con pruebas puntuales, si es que se verifica. Queríamos un desarrollo propio de gran envergadura que demostrara cómo hacemos las pruebas antes de que un cliente dependa de nuestro código.",
        built:
          "Un backend de ERP multiempresa en Java 21 y Spring Boot. Es un desarrollo interno: probado, pero no implantado en ningún cliente.",
        metric: { figure: "7.060", caption: "pruebas automatizadas en 484 clases de cálculo" },
        detail: [
          "Las cifras de pruebas corresponden a la ejecución de agosto de 2026 y cubren las 484 clases de cálculo del desarrollo.",
          "115 controladores REST. Multidivisa, multiempresa, permisos por rol y registro de auditoría.",
          "Lo mostramos como evidencia de cómo desarrollamos y probamos sistemas complejos. No es un sistema implantado en ningún cliente y no afirmamos nada sobre la exactitud de sus cálculos.",
        ],
      },
    ],
  },

  showcase: {
    eyebrow: "Pruébelo usted mismo",
    title: "Trece desarrollos. Elija uno y véalo funcionar.",
    sub: "Cada tarjeta es una demo que funciona de verdad, no una maqueta. Abra una y verá al instante un resultado de ejemplo.",
    sampleBadge: "Ejemplo",
    tryIt: "Probar",
    seeAll: "Ver todas las soluciones",
    disclaimer:
      "Cada ejemplo usa datos ficticios. Para ver uno funcionando con su propio proceso, envíenos una hoja de cálculo. Es gratis.",
    teasers: {
      invoiceScanner: "escaneada y desglosada en segundos",
      customerChatbot: "de confianza en la respuesta",
      appointmentBooking: "reservada y confirmada automáticamente",
      quotationGenerator: "presupuesto redactado, GST incluido",
      jobPostingWriter: "requisitos del puesto redactados",
      inventoryTracker: "artículos marcados para reponer",
      socialMediaManager: "publicaciones para redes, redactadas de una vez",
      documentTranslator: "idiomas, con un clic",
      employeeOnboarding: "tareas de incorporación programadas",
      salesAssistant: "correos de seguimiento en secuencia",
      complianceChecker: "cláusulas de alto riesgo detectadas",
      trainingContentGenerator: "módulos de formación creados",
      financialReportBuilder: "beneficio neto trimestral, explicado",
    },
  },

  contact: {
    eyebrow: "Contacto",
    title: "Treinta minutos y una respuesta honesta",
    sub: "Cuéntenos cuánto le cuesta hoy ese proceso y le diremos qué vale la pena desarrollar.",
    email: "Correo electrónico",
    phone: "Teléfono",
    reassurance:
      "Sin compromiso. El resultado del diagnóstico es suyo, continúe o no con nosotros.",
    name: "Nombre",
    company: "Empresa",
    message: "Mensaje",
    messagePlaceholder: "Cuéntenos sobre su proyecto...",
    send: "Enviar mensaje",
    sending: "Enviando...",
    success: "Gracias por su mensaje. Le responderemos en breve.",
    error:
      "Algo salió mal. Vuelva a intentarlo o escríbanos directamente por correo electrónico.",
    country: "País",
    staff: "Empleados",
    staffPick: "Cuántas personas",
    staffOptions: ["Menos de 10", "De 10 a 50", "De 51 a 200", "Más de 200"],
    spreadsheet: "Su hoja de cálculo (opcional)",
    spreadsheetHint:
      "Excel, CSV o Numbers, hasta 10 MB. Elimine la información confidencial; basta con una muestra de filas.",
    fileTooLarge: "El archivo supera los 10 MB. Envíe un fragmento más pequeño.",
  },

  // El folleto digital en /flyer. Solo afirma lo que afirma la presentación
  // de capacidades; véase docs/COMPANY.md.
  flyer: {
    eyebrow: "Singapur · Japón · Trabajamos en todo el mundo",
    headline: "De la hoja de cálculo al sistema.",
    who: "Para empresas de 10 a 200 personas que funcionan con hojas de cálculo, o con un sistema que un proveedor nunca terminó. Desarrollamos el software con el que realmente funciona su operación, y cada parte es de su propiedad.",
    ctaOffer: "Envíenos una hoja de cálculo",
    ctaDeck: "Descargar la presentación",
    proofEyebrow: "Tres cosas que son ciertas",
    proof: [
      {
        lead: "En producción en Japón",
        detail:
          "Un exportador de vehículos usados trabaja con un sistema que desarrollamos: inventario, CRM, facturas, documentos de embarque y pagos. En producción, en manos del cliente, hoy.",
      },
      {
        lead: "7.060 pruebas",
        detail:
          "Pruebas automatizadas en 484 clases de cálculo de nuestro ERP, según la ejecución de agosto de 2026. Un desarrollo interno, aún no implantado, sobre cuya exactitud no afirmamos nada.",
      },
      {
        lead: "Es suyo",
        detail:
          "El fundador escribe el código. La cuenta en la nube, la base de datos y el repositorio están a su nombre desde la primera semana, así que ningún proveedor puede tener a su negocio como rehén.",
      },
    ],
    demosEyebrow: "Pruebe antes de comprometerse",
    demosTitle: "Demos que funcionan, no diapositivas",
    demosSub: "{count} pequeños sistemas que puede ejecutar en el navegador con datos de ejemplo. Estos tres son los de uso más general.",
    demoOpen: "Abrir la demo",
    demosAll: "Ver las {count} demos",
    invoiceNowLink: "InvoiceNow: vea una factura electrónica de ejemplo creada a partir de una hoja de cálculo",
    offerEyebrow: "La oferta",
    offerTitle: "Envíenos una hoja de cálculo y se la mostraremos funcionando como un sistema.",
    offerBody:
      "Elija la hoja con la que funciona su negocio: presupuestos, inventario, órdenes de trabajo, entregas, lo que sea. En un plazo de dos semanas la verá convertida en un sistema que funciona, con sus propios datos, y tendrá una respuesta clara sobre lo que costaría el desarrollo completo.",
    offerPoints: ["Sin costo ni compromiso", "De 3 a 5 empresas al mes", "Lo que desarrollemos en la demo es suyo"],
    formEyebrow: "Empiece aquí",
    formTitle: "Una hoja de cálculo, un formulario",
    formSub: "Cuéntenos para qué usa hoy esa hoja. Respondemos en un plazo de dos días hábiles.",
    formReassurance:
      "Su archivo se guarda de forma privada, lo lee una sola persona y se elimina si lo solicita. No compartimos ni vendemos nada.",
    formSend: "Enviar la hoja de cálculo",
    messagePlaceholder: "¿Qué hace esta hoja por su negocio y dónde falla?",
    deckLine: "Descargue la presentación corporativa de 8 diapositivas. Sin necesidad de dejar su correo.",
    grantsLink: "Subvenciones en Singapur",
    backHome: "Volver al sitio principal",
  },

  testimonial: {
    eyebrow: "Testimonio",
    title: "¿Qué tal fue trabajar con StarTech?",
    intro: "Una o dos frases sobre el proyecto ayudan a otras empresas a decidir si trabajar con nosotros.",
    name: "Su nombre",
    role: "Su cargo",
    company: "Empresa",
    email: "Correo electrónico",
    quote: "Su testimonio",
    quotePlaceholder: "¿Qué necesitaba, cómo fue el proyecto y qué cambió después?",
    quoteHint: "Bastan de una a tres frases.",
    credit: "¿Cómo quiere que lo firmemos?",
    creditFull: "Nombre, cargo y empresa",
    creditAnonymous: "Solo cargo y sector, sin nombre",
    creditPrivate: "Solo comentarios internos; por favor, no lo publiquen",
    consent: "Al enviarlo, acepto que StarTech lo publique con el crédito indicado arriba y que pueda acortarlo si es demasiado largo.",
    send: "Enviar testimonio",
    sending: "Enviando…",
    thanksTitle: "¡Gracias!",
    thanksBody: "Lo hemos recibido. Gracias por su tiempo.",
    errorRequired: "Complete este campo.",
    errorEmail: "Escriba un correo electrónico válido.",
    errorQuoteShort: "Escriba al menos una frase (20 caracteres).",
    errorConsent: "Marque esta casilla para continuar.",
    error: "Algo salió mal. Inténtelo de nuevo.",
  },
  invoicenow: {
    eyebrow: "InvoiceNow · Singapur",
    headline: "Facturas electrónicas InvoiceNow, enviadas desde el sistema que ya usa",
    lead: "InvoiceNow es la red de facturación electrónica de Singapur, e IRAS la está implantando por fases para todas las empresas registradas en el GST. Conectamos el sistema o la hoja de cálculo desde la que factura a un punto de acceso de InvoiceNow.",
    ctaDemo: "Probar la factura de ejemplo",
    ctaFlyer: "Envíenos una hoja de cálculo",
    whatEyebrow: "Qué es",
    whatTitle: "InvoiceNow, explicado de forma sencilla",
    what: [
      {
        title: "Un archivo de datos, no un PDF",
        body: "Una factura InvoiceNow es un archivo estructurado (Peppol PINT SG, en XML) que el sistema del comprador lee directamente. Nadie tiene que volver a teclearla.",
      },
      {
        title: "Enviada por la red Peppol",
        body: "Su factura va a un punto de acceso, que localiza al comprador por su ID de Peppol (creado a partir de su UEN) y la entrega al punto de acceso del comprador.",
      },
      {
        title: "Una copia llega a IRAS",
        body: "En las empresas registradas en el GST, el punto de acceso también envía los datos de la factura a IRAS. Vendedor, comprador y sus dos puntos de acceso son las cuatro esquinas; IRAS es la quinta.",
      },
    ],
    whoEyebrow: "Quién debe usarla y cuándo",
    whoTitle: "IRAS la está implantando por fases para todas las empresas registradas en el GST",
    whoIntro: "Según IRAS, las empresas registradas en el GST deben enviar los datos de sus facturas a IRAS a través de InvoiceNow a partir de estas fechas:",
    phases: [
      { date: "1 nov 2025", text: "Sociedades que se registran voluntariamente en el GST dentro de los 6 meses siguientes a su constitución." },
      { date: "1 abr 2026", text: "Cualquier empresa que solicite el registro voluntario en el GST a partir de esta fecha." },
      { date: "1 abr 2028", text: "Empresas que soliciten el registro obligatorio en el GST a partir de esta fecha, y empresas ya registradas con suministros anuales de hasta S$200.000." },
      { date: "1 abr 2029", text: "Empresas ya registradas en el GST con suministros anuales de hasta S$1 millón." },
      { date: "1 abr 2030", text: "Empresas ya registradas en el GST con suministros anuales de hasta S$4 millones." },
      { date: "1 abr 2031", text: "Empresas ya registradas en el GST con suministros anuales de más de S$4 millones." },
    ],
    whoNote: "IRAS fija los tramos según los suministros declarados de 2025 y está notificando su fecha a cada empresa ya registrada. Consulte la página de IRAS para su caso concreto.",
    whoSource: "IRAS: requisito GST InvoiceNow (página actualizada el 8 de octubre de 2026)",
    accountant: "Nos dedicamos únicamente a la integración de software. Si InvoiceNow le aplica y qué tratamiento de GST corresponde a cada línea de factura son cuestiones que debe confirmar con su contador o con IRAS.",
    offerEyebrow: "Qué hacemos",
    offerTitle: "Conectamos el sistema o la hoja de cálculo desde la que factura a un punto de acceso de InvoiceNow.",
    offerBody: "Si factura desde un sistema propio, un ERP antiguo o una hoja de cálculo, la vía que indica IRAS es conectarse a través de un punto de acceso acreditado. Nosotros desarrollamos esa conexión: sus datos de facturación adaptados a PINT SG, enviados por la API del punto de acceso, y el estado de la entrega visible de nuevo en la herramienta donde usted trabaja.",
    offerPoints: [
      "Sus datos de facturación adaptados a PINT SG",
      "Enviados por la API del punto de acceso",
      "Estado de entrega y errores visibles donde usted trabaja",
    ],
    offerHonest: "StarTech no es proveedor de puntos de acceso ni está acreditada por IMDA. Una conexión real pasa por un punto de acceso acreditado por IMDA que elegimos junto con usted.",
    demoEyebrow: "Pruébelo",
    demoTitle: "Convierta una factura de ejemplo en XML PINT SG",
    demoIntro: "Rellene la factura o suba la plantilla CSV. Su navegador genera el XML y lo comprueba con un conjunto de reglas PINT SG. No se envía nada a ninguna parte.",
    sampleBadge: "Datos de ejemplo, no es una factura fiscal válida",
    csvTitle: "Empezar desde una hoja de cálculo",
    csvHint: "Una fila por línea de factura, con los datos de la factura y del comprador repetidos en cada fila. Los datos del vendedor se quedan en el formulario de abajo.",
    csvDownload: "Descargar la plantilla CSV",
    csvUpload: "Subir un archivo CSV",
    csvLoaded: "Se cargaron {count} líneas del archivo.",
    csvSkipped: "El archivo contiene {count} números de factura más; solo se cargó la primera factura.",
    csvErrorEmpty: "El archivo está vacío.",
    csvErrorColumns: "Faltan estas columnas en el archivo: {columns}",
    csvErrorRows: "El archivo tiene una fila de encabezado, pero ninguna línea de factura.",
    csvErrorRead: "No se pudo leer el archivo.",
    loadValid: "Rellenar con un ejemplo válido",
    loadBroken: "Rellenar con un ejemplo con errores",
    invoiceSection: "Datos de la factura",
    sellerSection: "Vendedor (su empresa)",
    buyerSection: "Comprador",
    linesSection: "Líneas de factura",
    fields: {
      invoiceNumber: "Número de factura",
      issueDate: "Fecha de emisión",
      dueDate: "Fecha de vencimiento",
      buyerReference: "Referencia del comprador o número de pedido",
      paymentTerms: "Condiciones de pago",
      name: "Razón social",
      uen: "UEN (número de entidad única)",
      gstRegNo: "Número de registro del GST",
      street: "Dirección",
      postalCode: "Código postal",
      description: "Descripción",
      quantity: "Cantidad",
      unit: "Unidad de medida",
      unitPrice: "Precio unitario (S$)",
      gstCategory: "Categoría del GST",
      lineAmount: "Importe de la línea",
    },
    units: {
      H87: "Pieza",
      HUR: "Hora",
      DAY: "Día",
      MON: "Mes",
    },
    categories: {
      SR: "SR · Tipo general, 9 %",
      ZR: "ZR · Tipo cero",
      ES33: "ES33 · Exento, reglamento 33",
      ESN33: "ESN33 · Exento, otros",
      OS: "OS · Fuera del ámbito del impuesto",
      NG: "NG · Vendedor no registrado en el GST",
    },
    categoryNote: "Los códigos de categoría proceden de la lista de códigos de PINT SG. Cuál corresponde a cada línea es una pregunta para su contador.",
    addLine: "Añadir una línea",
    removeLine: "Eliminar la línea {n}",
    lineLabel: "Línea {n}",
    errorNumber: "Escriba un número como 12.50, con un máximo de 4 decimales.",
    errorQuantity: "Escriba una cantidad mayor que cero, con un máximo de 4 decimales.",
    errorDate: "Escriba la fecha con el formato AAAA-MM-DD.",
    generate: "Generar el XML y ejecutar las comprobaciones",
    generating: "Generando…",
    resultEyebrow: "Resultado",
    totalsTitle: "Totales",
    totals: {
      net: "Total sin GST",
      gst: "Importe del GST",
      payable: "Importe a pagar",
    },
    checksTitle: "Comprobaciones",
    checksSummary: "{passed} de {total} comprobaciones superadas",
    pass: "Correcto",
    fail: "Error",
    demoCheck: "Comprobación de la demo de StarTech, no es una regla de PINT SG",
    checksSource: "Los ID de regla proceden del schematron de PINT SG Billing v1.4.1, publicado el 25 de mayo de 2026. Es un subconjunto que se ejecuta en su navegador; un punto de acceso realiza la validación completa antes de enviar nada.",
    checks: {
      specIds: "Los identificadores de especificación y de proceso de negocio son los de facturación PINT SG",
      invoiceNumber: "La factura tiene número",
      issueDate: "Hay fecha de emisión y todas las fechas tienen el formato AAAA-MM-DD",
      dueOrTerms: "Hay un importe pendiente de pago, así que figura una fecha de vencimiento o unas condiciones de pago",
      buyerReference: "Figura una referencia del comprador o un número de pedido",
      currency: "La moneda de la factura es SGD, sin una moneda fiscal distinta",
      sellerName: "Figura la razón social del vendedor",
      buyerName: "Figura la razón social del comprador",
      sellerEndpoint: "El vendedor tiene dirección Peppol (esquema 0195, a partir del UEN)",
      buyerEndpoint: "El comprador tiene dirección Peppol (esquema 0195, a partir del UEN)",
      sellerLegalId: "El UEN del vendedor figura como su registro legal",
      sellerGstId: "Se cobra GST, así que figura el número de registro del GST del vendedor",
      sellerAddress: "Figuran la dirección y el código postal del vendedor",
      buyerAddress: "Figuran la dirección y el código postal del comprador",
      countries: "Las direcciones del vendedor y del comprador llevan código de país",
      uuid: "La factura tiene un identificador único (UUID) con el formato correcto",
      linesNamed: "Hay al menos una línea y todas tienen descripción",
      lineCategories: "Cada línea tiene un código de categoría del GST de Singapur válido",
      lineAmounts: "El importe de cada línea es igual a cantidad × precio unitario",
      netTotals: "El total sin GST es igual a la suma de los importes de las líneas",
      gstAmounts: "El GST de cada categoría es igual a base imponible × tipo, y la suma coincide con el total de GST",
      payable: "El total con GST y el importe a pagar cuadran",
      decimals: "Ningún importe tiene más de 2 decimales",
      noGst: "Una línea de vendedor no registrado (NG) no se mezcla con líneas con GST",
      noGstNumber: "Una factura con una línea NG no lleva número de GST del vendedor",
      uenFormat: "Ambos UEN tienen un formato de UEN válido",
    },
    xmlTitle: "El XML generado",
    download: "Descargar el XML",
    nextEyebrow: "Qué pasa después",
    nextTitle: "Cómo se enviaría realmente este archivo",
    next: [
      {
        title: "Su sistema genera el archivo",
        body: "En una conexión real, el XML se genera a partir de sus propios datos de facturación cada vez que emite una factura. Nadie lo teclea.",
      },
      {
        title: "Va a un punto de acceso",
        body: "Su sistema lo envía a un punto de acceso acreditado por IMDA a través de la API de ese proveedor. El punto de acceso realiza la validación PINT SG completa.",
      },
      {
        title: "El comprador lo recibe",
        body: "El punto de acceso localiza el punto de acceso del comprador en el directorio Peppol y entrega la factura en el sistema del comprador.",
      },
      {
        title: "IRAS recibe una copia",
        body: "Cuando se active la función de envío, el punto de acceso también enviará los datos de la factura a IRAS. Esa es la quinta esquina.",
      },
    ],
    nextNote: "Esta página no se conecta a ningún punto de acceso. Una conexión real usa un punto de acceso acreditado por IMDA que se elige junto con usted.",
    ctaTitle: "¿Factura hoy desde una hoja de cálculo?",
    ctaBody: "Envíenos la hoja de cálculo desde la que factura. Le mostraremos cómo se traslada a InvoiceNow y le diremos con claridad qué supondría una conexión. Sin costo y sin compromiso.",
    ctaButton: "Enviar una hoja de cálculo",
    sourcesTitle: "Fuentes",
    sourceIras: "IRAS: requisito GST InvoiceNow",
    sourcePint: "Peppol: especificación PINT SG Billing v1.4.1",
    sourceImda: "IMDA: InvoiceNow",
    backHome: "Volver al sitio principal",
  },

  singpass: {
    eyebrow: "Actualización de Singpass · FAPI 2.0",
    title: "El inicio de sesión con Singpass debe pasar a FAPI 2.0 antes del 31 de diciembre de 2026",
    intro:
      "Si su sitio web o su aplicación tiene un botón «Iniciar sesión con Singpass», o rellena formularios con Myinfo, tiene que adoptar el nuevo estándar de seguridad de Singpass antes de que termine 2026.",
    source: "La fecha límite, tal como la publica Singpass",
    ctaCheck: "Pídanos que revisemos su integración",
    ctaDemo: "Ejecutar la demo",
    changesEyebrow: "Qué cambia",
    changesTitle: "Cinco cambios en el funcionamiento del inicio de sesión",
    changes: [
      {
        lead: "La solicitud se envía por adelantado",
        detail:
          "Su servidor envía primero la solicitud de inicio de sesión a Singpass (PAR), y el navegador del usuario solo lleva una referencia corta. No hay nada en la barra de direcciones que se pueda alterar.",
      },
      {
        lead: "Una prueba de un solo uso por inicio de sesión",
        detail:
          "Su servidor demuestra que fue él quien inició el proceso (PKCE), así que un código interceptado no le sirve a nadie más.",
      },
      {
        lead: "Tokens vinculados a su clave",
        detail:
          "Cada código y cada token solo funcionan junto con una clave que guarda su servidor (DPoP). Un token filtrado no se puede reutilizar.",
      },
      {
        lead: "La identidad va cifrada",
        detail:
          "Ahora cada token de ID se cifra con su clave, y el NRIC pasó a un campo nuevo. El código que lee el formato antiguo deja de funcionar.",
      },
      {
        lead: "Redirecciones y errores más estrictos",
        detail:
          "Ya no se aceptan enlaces de aplicación con esquema propio, las apps de Login deben indicar para qué es cada inicio de sesión, y Singpass ahora devuelve los errores a su sitio, que tiene que gestionarlos.",
      },
    ],
    migrationLink: "Guía de migración de Singpass para apps de Login y Myinfo (v5)",
    whoEyebrow: "A quién afecta",
    whoTitle: "A cualquier sitio o app que use Singpass para iniciar sesión o rellenar datos personales",
    who: [
      "Sitios web, portales y apps móviles con «Iniciar sesión con Singpass»",
      "Formularios que rellenan los datos de una persona desde Myinfo",
      "Integraciones creadas antes de febrero de 2026; las apps registradas desde entonces ya tenían que usar FAPI 2.0",
      "Integraciones con Myinfo v3 y v4, a las que Singpass pidió pasar a Myinfo v5 antes de finales de septiembre de 2026",
    ],
    corppass: "El inicio de sesión con Corppass tiene su propia fecha límite, posterior: el 31 de marzo de 2027.",
    corppassLink: "Calendario de Corppass",
    riskEyebrow: "Si no migra",
    riskTitle: "Cuente con que el inicio de sesión antiguo dejará de funcionar",
    riskBody:
      "Singpass exige que todas las integraciones usen FAPI 2.0 antes del 31 de diciembre de 2026, y retiró la documentación del flujo antiguo el 14 de julio de 2026. Una integración que siga con el flujo antiguo debe contar con que el inicio de sesión con Singpass o el relleno automático con Myinfo fallen después de esa fecha: personas que no pueden entrar y formularios que no pueden completar.",
    demoEyebrow: "Demo de referencia funcional",
    demoTitle: "Todo el flujo FAPI 2.0, ejecutándose en su navegador",
    demoIntro:
      "Ejecuta los pasos reales del protocolo contra un servidor Singpass simulado que construimos para la demo. Las claves se generan en el momento en su navegador, la persona es ficticia y no se envía nada a Singpass. Se muestran todas las solicitudes y respuestas, con los tokens abreviados.",
    demoNotice:
      "Servidor simulado: no es Singpass y no está conectado a Singpass ni a GovTech. El mismo código cliente también funciona contra el entorno de pruebas del propio Singpass: pruébelo con el botón de abajo.",
    appType: "Tipo de app",
    appLogin: "Singpass Login",
    appMyinfo: "Myinfo (v5)",
    run: "Ejecutar el flujo",
    runAgain: "Ejecutarlo otra vez",
    running: "Ejecutando el flujo…",
    allPassed:
      "Se superaron todos los pasos. Los datos de abajo llegaron cifrados y firmados, mediante un código y unos tokens vinculados a la clave de este navegador.",
    failed: "Un paso falló. Su solicitud y su respuesta se muestran abajo.",
    cancelled:
      "Inicio de sesión cancelado. Singpass devuelve un error a su sitio, y su sitio muestra su propio mensaje, nunca el texto de error de Singpass.",
    details: "Solicitud y respuesta",
    status: {
      pending: "Sin empezar",
      running: "En curso",
      waiting: "Esperando su decisión",
      done: "Superado",
      error: "Fallido",
    },
    steps: {
      register: {
        title: "Registrar la app",
        body: "Su navegador crea una clave de firma y una de cifrado, y registra las mitades públicas en el servidor simulado, como se haría en el Singpass Developer Portal.",
      },
      discovery: {
        title: "Leer la configuración del servidor",
        body: "Los endpoints y los algoritmos salen de la configuración OpenID, no de direcciones fijadas en el código.",
      },
      session: {
        title: "Crear los secretos de este inicio de sesión",
        body: "Un state, un nonce, un verificador PKCE (S256) y una clave DPoP nuevos, que se usan solo para este inicio de sesión y luego se descartan.",
      },
      par: {
        title: "Enviar la solicitud por adelantado (PAR)",
        body: "La solicitud de inicio de sesión va primero al servidor, con una aserción de cliente firmada (private_key_jwt) y una prueba DPoP. El servidor responde con un request_uri de corta duración.",
      },
      authorize: {
        title: "Enviar a la persona a Singpass",
        body: "La dirección solo lleva client_id y request_uri. En el servicio real, en este punto la persona aprueba el inicio de sesión en la app de Singpass.",
      },
      redirect: {
        title: "Gestionar la vuelta",
        body: "Comprobar state e iss antes de fiarse del código.",
      },
      token: {
        title: "Canjear el código por tokens",
        body: "Envía el código, el verificador PKCE, una nueva aserción de cliente y una nueva prueba DPoP. Los tokens vuelven vinculados a la clave DPoP.",
      },
      idToken: {
        title: "Descifrar y verificar el token de ID",
        body: "Se descifra con su clave de cifrado, se comprueba la firma con las claves publicadas por el servidor (JWKS) y, después, iss, aud, exp y nonce.",
      },
      userinfo: {
        title: "Obtener los datos de Myinfo",
        body: "Authorization: DPoP, con una prueba vinculada al token de acceso (ath). La respuesta también va cifrada y firmada, dentro de person_info.",
      },
      replay: {
        title: "Probar un código robado",
        body: "Alguien que copió el código y el verificador PKCE los prueba desde otro dispositivo, con su propia clave. El servidor debe rechazarlo.",
        refused: "Rechazado, como debe ser: el código solo funciona con la clave que lo solicitó.",
        accepted: "El servidor aceptó un código robado. Eso es un fallo.",
      },
    },
    loginTitle: "Inicio de sesión simulado de Singpass",
    loginBody:
      "En Singpass, la persona escanearía ahora un código QR con la app de Singpass. Aquí decide usted por la persona de ejemplo.",
    loginRequested: "Datos solicitados",
    loginPurpose: "Finalidad",
    approve: "Entrar como la persona de ejemplo",
    cancel: "Cancelar el inicio de sesión",
    sample: "Persona de ejemplo, no real",
    resultTitle: "Lo que recibe su sitio",
    errorGeneric: "Algo salió mal. Vuelva a ejecutar el flujo dentro de un minuto.",
    offerEyebrow: "Lo que ofrecemos",
    offerTitle: "Revisamos y actualizamos su integración con Singpass",
    offerSteps: [
      {
        lead: "Revisión",
        detail:
          "Leemos su código actual de Singpass o Myinfo y le decimos por escrito qué tiene que cambiar y cuánto tiempo llevará.",
      },
      {
        lead: "Actualización",
        detail:
          "Incorporamos PAR, PKCE, DPoP y tokens de ID cifrados en su código, y hacemos las pruebas en el entorno de pruebas de Singpass con la app de su propia organización.",
      },
      {
        lead: "Puesta en marcha",
        detail:
          "Pasamos producción al nuevo flujo antes de la fecha límite. Singpass permite que el flujo antiguo y el nuevo funcionen en paralelo, así que el cambio puede hacerse por etapas.",
      },
    ],
    honesty:
      "Para ser claros: esta demo es nuestra implementación de referencia contra un servidor simulado. Todavía no hemos completado una migración de Singpass para ningún cliente y no somos socios de Singpass ni de GovTech. Su app de Singpass sigue registrada a nombre de su organización.",
    otherWork: "Vea qué más desarrollamos",
    formEyebrow: "Revisión de Singpass",
    formTitle: "Pídanos que revisemos su inicio de sesión con Singpass",
    formSub: "Indíquenos qué sitio web o aplicación tiene el inicio de sesión con Singpass. Le respondemos en un plazo de dos días hábiles explicándole qué supone el cambio a FAPI 2.0 para ese sitio o aplicación.",
    formPlaceholder: "¿Qué sitio o aplicación tiene el inicio de sesión con Singpass? ¿Quién lo desarrolló? ¿Usa Myinfo o Corppass?",
    formSend: "Solicitar una revisión de Singpass",
    flyerLine: "Singpass debe pasar a FAPI 2.0 antes del 31 de diciembre de 2026. Vea nuestra demo funcional del nuevo inicio de sesión.",
    stagingTitle: "Pruébelo en el entorno de pruebas de Singpass",
    stagingBody: "Este botón ejecuta el mismo cliente contra el propio entorno de pruebas de Singpass, con la app de pruebas de StarTech. Solo pueden entrar las cuentas de prueba de Singpass; las cuentas reales no.",
    stagingButton: "Iniciar sesión con Singpass (pruebas)",
    stagingResult: "El entorno de pruebas de Singpass devolvió este token de ID, descifrado y verificado",
    stagingCancelled: "Se canceló el inicio de sesión de prueba.",
    stagingFailed: "El inicio de sesión de prueba no se completó. Inténtelo de nuevo más tarde.",
  },

  charities: {
    eyebrow: "Subvenciones para organizaciones benéficas",
    title: "Una subvención puede pagar hasta el 80% del nuevo sistema de su organización benéfica",
    intro: "Las organizaciones benéficas y las agencias de servicios sociales de Singapur pueden obtener financiación para la mayor parte de un sistema de reservas, un sistema de expedientes o un asistente de IA para su personal. StarTech lo desarrolla y le entrega, sin coste, un presupuesto cerrado en el formato que exige su solicitud.",
    ctaQuote: "Pedir un presupuesto",
    ctaWhich: "Ver qué subvención encaja",
    grantsEyebrow: "Qué subvención encaja",
    grantsTitle: "Dos subvenciones, según el tipo de organización",
    grants: [
      {
        who: "Agencias de servicios sociales",
        name: "Programa de Transformación y Sostenibilidad de NCSS (Green Lane)",
        points: [
          "Hasta el 80% del coste, durante un máximo de 3 años.",
          "Herramientas de reservas, gestión de eventos, gestión de casos y productividad con IA: hasta el 80% de cada una, dentro del límite del programa por herramienta.",
          "Basta un solo presupuesto: el nuestro, en la plantilla de NCSS. No hay lista de proveedores aprobados.",
          "Para agencias con al menos 2 años de actividad y una evaluación OHFSS vigente.",
          "Las solicitudes de esta ronda cierran el 31 de enero de 2027 y vuelven a abrir el 1 de abril de 2027.",
        ],
        source: "El programa en el sitio de NCSS",
      },
      {
        who: "Otras organizaciones benéficas registradas e IPC",
        name: "Fondo de Capacidades para Organizaciones Benéficas (Charities Capability Fund)",
        points: [
          "El 80% el primer año y el 50% los años 2 y 3, dentro del límite del fondo.",
          "Sistemas de reservas, voluntariado, donantes y gestión de casos, y herramientas de productividad con IA. Basta un solo presupuesto: el nuestro.",
          "Un sitio web nuevo: el 80%, dentro del límite del fondo, para organizaciones por debajo de su límite de tamaño.",
          "Las solicitudes cierran el 31 de enero de 2027.",
        ],
        source: "El fondo en charities.gov.sg",
      },
    ],
    examplesEyebrow: "Lo que paga la subvención",
    examplesTitle: "Tres ejemplos",
    examples: [
      {
        name: "Reservas y asistencia en línea",
        grant: "Agencias de servicios sociales: Green Lane",
        detail: "Las personas se inscriben en línea, reciben recordatorios y registran su llegada con un código QR. Usted ve quién vino sin volver a teclear nada.",
      },
      {
        name: "Asistente de IA para el personal",
        grant: "Agencias de servicios sociales: Green Lane",
        detail: "Escribe el primer borrador de sus cartas, informes y respuestas a partir de sus propias plantillas, para que el personal lo revise. También responde a las preguntas del personal a partir de sus propios archivos y muestra de dónde sale cada respuesta. Para un máximo de 30 empleados.",
      },
      {
        name: "Reservas o inscripción de voluntarios",
        grant: "Organizaciones benéficas: Charities Capability Fund",
        detail: "Las personas se inscriben en línea y reciben recordatorios, y usted puede descargar una lista de quién vino.",
      },
    ],
    shareLabel: "La subvención paga hasta",
    examplesNote: "StarTech no está registrada para el GST, así que no se añade GST. Los precios incluyen alojamiento y soporte. NCSS decide el importe final de la subvención. Cada factura se paga en un plazo de 7 días.",
    stepsEyebrow: "Cómo funciona",
    stepsTitle: "De su primer mensaje a un sistema que su equipo usa",
    steps: [
      {
        lead: "Cuéntenos qué le quita más tiempo",
        detail: "Un formulario que imprime, una hoja de cálculo que vuelve a teclear, una lista que persigue por teléfono.",
      },
      {
        lead: "Reciba un presupuesto cerrado",
        detail: "En el formato que exige su solicitud, con el coste desglosado año por año. Sin coste.",
      },
      {
        lead: "Usted presenta la solicitud",
        detail: "El trabajo empieza solo cuando se aprueba la subvención. No se paga nada antes.",
      },
      {
        lead: "Su equipo empieza a usarlo",
        detail: "Configuración, traslado de sus registros y una sesión práctica para su personal.",
      },
    ],
    rulesEyebrow: "Conviene saber",
    rulesTitle: "Cuatro reglas antes de solicitar",
    rules: [
      "Solicite al menos 2 meses antes de que empiece el trabajo. Para el Charities Capability Fund, envíe la solicitud antes de mediados de enero de 2027.",
      "En el Charities Capability Fund, las herramientas de reservas, eventos, voluntariado, gestión de casos e IA solo necesitan un presupuesto: el nuestro. Solo unos pocos elementos de mayor importe necesitan tres presupuestos: trabajo remoto, inicio de sesión con Singpass y Singpass myInfo.",
      "En Green Lane, los sistemas de voluntariado y de donantes solo cuentan como mejoras de uno que ya usa.",
      "Empezar o pagar antes de la aprobación puede hacerle perder la subvención.",
    ],
    honesty: "StarTech no es un proveedor designado por NCSS, y Green Lane no tiene proveedores designados. Confirme las reglas vigentes con NCSS o en charities.gov.sg antes de solicitar.",
    formEyebrow: "Pedir un presupuesto",
    formTitle: "Pida un presupuesto para su solicitud",
    formSub: "Cuéntenos qué hace hoy su equipo a mano. Respondemos en dos días hábiles con lo que se podría crear y qué subvención encaja.",
    formPlaceholder: "¿Qué le quita más tiempo a su equipo? ¿Su organización es una agencia de servicios sociales (miembro de NCSS) u otra organización benéfica?",
    formSend: "Pedir un presupuesto",
  },

  stickyCta: {
    line: "Una llamada de 20 minutos: vea las pantallas previstas para su tipo de organización.",
    action: "Reservar una vista previa",
  },

  footer: {
    rights: "StarTech Innovation Pte. Ltd.",
  },

  // The "Get our updates" sign-up: the footer and /updates (src/components/UpdatesSignup.tsx).
  // consent must match SIGNUP_CONSENT in worker/subscribe.ts word for word.
  updates: {
    eyebrow: "Novedades",
    title: "Reciba nuestras novedades",
    intro: "Un correo breve de StarTech Innovation aproximadamente una vez por trimestre. Puede darse de baja en cualquier momento.",
    containsTitle: "Qué incluye cada actualización",
    contains: [
      "Lo que hemos construido recientemente y qué cambió para la empresa que lo usa.",
      "Nuevas demos funcionales que puede probar con datos de ejemplo.",
      "Consejos prácticos sobre software e IA para empresas.",
    ],
    confirmNote: "Primero le pedimos que confirme por correo, así nadie puede suscribirle sin que usted lo sepa.",
    email: "Correo electrónico",
    consent: "Deseo recibir la actualización de StarTech Innovation aproximadamente una vez por trimestre. Puedo darme de baja en cualquier momento.",
    send: "Suscribirme",
    sending: "Enviando…",
    thanksTitle: "Revise su bandeja de entrada",
    thanksBody: "Si esta dirección aún no está en nuestra lista, le enviamos un correo con un enlace para confirmarla.",
    errorEmail: "Introduzca una dirección de correo válida.",
    errorConsent: "Marque esta casilla para suscribirse.",
    error: "Algo salió mal. Inténtelo de nuevo.",
    footerLead: "Aproximadamente una vez por trimestre: lo que construimos, nuevas demos y consejos prácticos.",
    more: "Qué incluye la actualización",
  },

  demos: {
    signIn: {
      title: "Personalizar {title}",
      subtitle: "Inicie sesión con Google para generar resultados personalizados con sus propios datos.",
      notConfigured: "El inicio de sesión aún no está disponible. Vuelva a intentarlo pronto.",
      signedInAs: "Sesión iniciada como",
      backToSample: "← Volver al ejemplo",
    },
  },
};
