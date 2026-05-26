/**
 * Datos semanales de KRs — Squad Venta SOFIA
 *
 * Cómo actualizar cada semana:
 * 1. Copiá el bloque de la semana anterior como plantilla.
 * 2. Cambiá el id (ej. "W2026-20"), fechas y números.
 * 3. Agregá la nueva semana AL PRINCIPIO del array SEMANAS (la más reciente arriba).
 * 4. Abrí index.html en el navegador.
 *
 * Fuente de referencia: dashboard KRs Venta + Sofia-rules/02-metricas-diseno.md
 */
const SEMANAS = [
  {
    id: "W2026-19",
    label: "Semana 19 · 2026",
    fechas: "4 al 10 de mayo",
    esCompleta: true,
    resumen: {
      titulo: "Entran más en Vuelos, pero todavía compran poco",
      texto:
        "Esta semana KR1 en Vuelos subió fuerte gracias al botón FGUI en la página de resultados. KR2 casi no se movió: quien entra todavía convierte poco comparado con lo que hace la industria con chatbots. KR3 sigue en 3 de 6 productos.",
      semaforo: "amarillo",
    },
    kr1: {
      explicacion:
        "De cada 100 personas que buscan vuelos/hoteles/etc. en Despegar, ¿cuántas también hacen una búsqueda real en SOFIA?",
      productos: [
        {
          nombre: "Vuelos",
          valor: "2,49%",
          wow: "+8,7%",
          wowRef: "2,29% la semana anterior",
          tendencia: "up",
          nota: "Mejor semana del trimestre. El AB de FGUI (“Buscar con SOFIA”) empuja: +31% vs antes del experimento.",
        },
        {
          nombre: "Hoteles",
          valor: "1,14%",
          wow: "Estable",
          wowRef: "Rango habitual 1,0–1,5%",
          tendencia: "flat",
          nota: "Sin cambio relevante. Falta escala en entry points de alta intención.",
        },
        {
          nombre: "Actividades",
          valor: "2,22%",
          wow: "Estable",
          wowRef: "~2,2% desde semana 17",
          tendencia: "flat",
          nota: "Comportamiento predecible.",
        },
        {
          nombre: "Insurance",
          valor: "2,08%",
          wow: "Volátil",
          wowRef: "Pocos datos",
          tendencia: "warn",
          nota: "El volumen es chico: un día raro mueve mucho el porcentaje.",
        },
      ],
    },
    kr2: {
      explicacion:
        "De quienes ya buscaron en SOFIA, ¿cuántos terminaron comprando en Despegar? KR2b (7 días) es el número oficial del semestre.",
      productos: [
        {
          nombre: "Vuelos",
          kr2a: "3,11%",
          kr2b: "3,38%",
          tendencia: "flat",
          nota: "Benchmark industria con chatbot: ~12,3%. Estamos en ~3,4% — hay mucho margen de mejora en la experiencia post-búsqueda.",
        },
        {
          nombre: "Hoteles",
          kr2a: "1,19%",
          kr2b: "1,19%",
          tendencia: "flat",
          nota: "Similar a sitios travel (2–4%). Serie comparable recién desde junio 2026.",
        },
        {
          nombre: "Actividades",
          kr2a: "3,62%",
          kr2b: null,
          tendencia: "flat",
          nota: "Sin KR2b publicado esta semana.",
        },
        {
          nombre: "Insurance",
          kr2a: "21,98%",
          kr2b: null,
          tendencia: "warn",
          nota: "Número alto pero con pocos casos — no usar para decisiones grandes.",
        },
      ],
      benchmark: {
        sofia: "3,4%",
        industria: "12,3%",
        gap: "3,6×",
      },
    },
    kr3: {
      activos: 3,
      total: 6,
      listaActivos: ["Vuelos", "Hoteles", "Insurance"],
      backlog: ["Transfers", "Autos", "Actividades"],
      nota: "Sin cambios esta semana.",
    },
    contexto: {
      tripId: { actual: "~30%", meta: "45%" },
      gbSofia: { actual: "~3,6%", meta: "7%" },
      gbDiario: "~600–800 compras/día atribuidas a SOFIA",
    },
    iniciativas: [
      {
        nombre: "FGUI — Buscar con SOFIA (Vuelos)",
        kr: "KR1",
        estado: "AB 50%",
        impacto: "+31% searchers vs baseline; engagement post-búsqueda ~52%",
      },
      {
        nombre: "Hotel Card Design",
        kr: "KR2",
        estado: "AB 50%",
        impacto: "CVR de punta a punta +33% direccional",
      },
      {
        nombre: "Secciones Vuelos / Hoteles",
        kr: "KR2",
        estado: "En diseño",
        impacto: "Todavía no en producción",
      },
      {
        nombre: "SOFIA Insights (tips pre-cards)",
        kr: "KR2",
        estado: "Research",
        impacto: "Apunta a mejorar interacción post-búsqueda (S4–S5)",
      },
    ],
    alertas: [
      "La semana del 1° de mayo distorsiona Vuelos — comparar con cuidado.",
      "Las compras tardan ~5–6 días en aparecer: los últimos días de la semana pueden verse en cero.",
      "Insurance y Actividades tienen poco volumen — mirar tendencia de varias semanas, no solo una.",
    ],
  },
  {
    id: "W2026-18",
    label: "Semana 18 · 2026",
    fechas: "27 abr al 3 may",
    esCompleta: true,
    resumen: {
      titulo: "Semana con feriado — Vuelos un poco más bajo",
      texto:
        "El 1° de mayo achicó el denominador de buscadores en Vuelos. KR1 en Vuelos quedó en 2,29%. KR2 estable. Usar esta semana como referencia WoW para W19, no como tendencia de largo plazo.",
      semaforo: "amarillo",
    },
    kr1: {
      explicacion:
        "De cada 100 personas que buscan en Despegar, ¿cuántas también buscan en SOFIA?",
      productos: [
        {
          nombre: "Vuelos",
          valor: "2,29%",
          wow: "—",
          wowRef: "Semana con feriado",
          tendencia: "flat",
          nota: "Base de comparación para W19.",
        },
        {
          nombre: "Hoteles",
          valor: "~1,1%",
          wow: "Estable",
          wowRef: "",
          tendencia: "flat",
          nota: "",
        },
      ],
    },
    kr2: {
      explicacion:
        "Conversión de searchers SOFIA a compra confirmada.",
      productos: [
        {
          nombre: "Vuelos",
          kr2a: "~3,0%",
          kr2b: "~3,2%",
          tendencia: "flat",
          nota: "Estimado de referencia — completar con dashboard cuando esté disponible.",
        },
      ],
      benchmark: {
        sofia: "~3,2%",
        industria: "12,3%",
        gap: "3,8×",
      },
    },
    kr3: {
      activos: 3,
      total: 6,
      listaActivos: ["Vuelos", "Hoteles", "Insurance"],
      backlog: ["Transfers", "Autos", "Actividades"],
      nota: "Sin cambios.",
    },
    contexto: {
      tripId: { actual: "~30%", meta: "45%" },
      gbSofia: { actual: "~3,6%", meta: "7%" },
      gbDiario: "~600–800 compras/día",
    },
    iniciativas: [],
    alertas: [
      "Semana cortada por feriado — no sacar conclusiones fuertes de Vuelos.",
    ],
  },
];
