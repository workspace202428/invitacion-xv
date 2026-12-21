/* =========================================================================
   CONFIGURACIÓN DE LA INVITACIÓN — EDITA SOLO ESTE ARCHIVO
   =========================================================================
   Cuando tengas los datos reales del evento, reemplaza el texto que está
   entre comillas. No borres las comillas (""), las comas (,) ni las llaves.
   ========================================================================= */

window.INVITACION_CONFIG = {
  // Título breve que aparece arriba del nombre
  etiquetaSuperior: "Mis XV Años",

  // Nombre de la quinceañera
  nombreQuinceanera: "[Nombre de la quinceañera]",

  // Iniciales opcionales para el sello dorado del sobre (ej. "M" o "M.G.")
  // Si lo dejas vacío (""), se muestra una estrella ornamental estilo charro
  inicialesSello: "",

  // Texto que aparece debajo del sobre cerrado
  textoAbrirSobre: "Toca el sobre para abrir",

  // Mensaje principal de invitación (puedes usar \n para saltos de línea)
  mensajeInvitacion:
    "[Aquí irá el mensaje especial de invitación]\n[Puedes escribir dos o tres líneas con el tono que prefieras]",

  // Sección de padres (cambia mostrar a false si prefieres ocultarla)
  padres: {
    mostrar: true,
    titulo: "Con la bendición de mis padres",
    lista: [
      "[Nombre de mamá]",
      "[Nombre de papá]"
    ]
  },

  // Sección opcional de padrinos (pon mostrar: true cuando quieras activarla)
  padrinos: {
    mostrar: false,
    titulo: "Mis padrinos",
    lista: []
  },

  // Fecha y hora del evento (texto visible en la tarjeta)
  fechaTexto: "[Fecha del evento]",
  horaTexto: "[Hora del evento]",

  /* Fecha y hora exacta para el CONTADOR REGRESIVO.
     Formato ISO con zona horaria de México centro (-06:00):
     Ejemplo: "2027-06-19T18:00:00-06:00"  (Año-Mes-Día T Hora:Min:Seg -06:00)
     Mientras esté vacío (""), el contador permanecerá en 00:00:00:00. */
  fechaEventoISO: "",

  // Ubicación del evento (sin mapa integrado, con botón para copiar)
  ubicacion: {
    titulo: "Recepción",
    nombreLugar: "[Nombre del lugar o salón]",
    // Escribe aquí la dirección completa real cuando la tengas.
    // Mientras esté vacía (""), se mostrará el texto de vista previa.
    direccionCompleta: "",
    textoVistaPrevia: "[Dirección completa del evento]"
  },

  // Música de fondo (guarda tu archivo en assets/audio/ y escribe la ruta)
  // Ejemplo: "assets/audio/cancion.mp3"
  // Mientras esté vacío (""), el botón mostrará un aviso suave al tocarlo.
  musica: {
    archivo: ""
  },

  // Mensaje final de cierre
  mensajeCierre: "[Mensaje breve de despedida o agradecimiento]"
};