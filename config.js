/* =========================================================================
   CONFIGURACIÓN DE LA INVITACIÓN — MIS XV AÑOS DE DANAE
   =========================================================================
   Aquí puedes actualizar cualquier dato sin tocar el diseño ni la lógica.
   No borres comillas (""), comas (,) ni llaves ({ }).
   ========================================================================= */

window.INVITACION_CONFIG = {
  // Título superior
  etiquetaSuperior: "Mis XV Años",

  // Nombre de la quinceañera
  nombreQuinceanera: "Danae",

  // Inicial elegante para el sello del sobre
  inicialesSello: "D",

  // Indicación debajo del sobre cerrado
  textoAbrirSobre: "Toca el sobre para abrir",

  // Mensaje principal de invitación
  mensajeInvitacion: "Te invito a acompañarme en este día tan especial.",

  // Fecha mostrada en la tarjeta y en la vista previa del sobre
  fecha: {
    mes: "Febrero",
    dia: "6",
    anio: "2027",
    textoCompleto: "Febrero 6, 2027"
  },

  /* Fecha y hora exacta para el CONTADOR REGRESIVO.
     Apunta a las 7:00 p. m. del 6 de febrero de 2027 (Misa),
     horario del centro de México (-06:00). */
  fechaEventoISO: "2027-02-06T19:00:00-06:00",
  textoReferenciaContador: "Para dar inicio con la misa · 7:00 p. m.",

  // Madre
  padres: {
    mostrar: true,
    titulo: "Con la bendición de Dios y mi madre",
    lista: [
      "Karla Gómez"
    ]
  },

  // Padrinos
  padrinos: {
    mostrar: true,
    titulo: "Mis padrinos",
    lista: [
      "Juan Gómez",
      "Patricia Balderas"
    ]
  },

  // Lugares del evento (cada uno con su botón independiente para copiar dirección)
  eventos: [
    {
      id: "misa",
      titulo: "Misa",
      icono: "iglesia",
      hora: "7:00 p. m.",
      nombreLugar: "Parroquia de San José Las Palmas",
      direccionCompleta: "Av. Pantitlán 81, Col. Las Palmas, Nezahualcóyotl"
    },
    {
      id: "recepcion",
      titulo: "Recepción",
      icono: "brindis",
      hora: "8:00 p. m.",
      nombreLugar: "Salón de Luz",
      direccionCompleta: "Calle Uno #150, Agrícola Pantitlán"
    }
  ],

  // Música de fondo
  // Coloca tu canción en: invitacion-xv/assets/audio/musica.mp3
  // (Sin diagonal "/" al inicio para que funcione bien en GitHub Pages)
  musica: {
    archivo: "assets/audio/musica.mp3",
    volumen: 0.7,        // Nivel cómodo entre 0.1 (suave) y 1.0 (máximo)
    fadeInMs: 1800,      // Entrada suave en milisegundos al abrir el sobre
    iniciarAlAbrir: true // Inicia automáticamente con el toque en el sobre
  },

  // Mensaje final opcional (si queda vacío "", solo se muestra el ornamento de cierre)
  mensajeCierre: ""
};