/* MEDICAL MARC · datos de contacto y medición
   WhatsApp debe guardarse con código de país, solo números.
   El número de llamadas es independiente del selector de WhatsApp.
*/
window.MEDICAL_MARC_CONFIG = {
  phoneDisplay: "56 5218 7978",
  phoneE164: "+525652187978",
  whatsappContacts: [
    { label: "WhatsApp 1", display: "56 5218 7978", number: "525652187978" },
    { label: "WhatsApp 2", display: "55 1694 1187", number: "525516941187" }
  ],
  // Tarifas opcionales en MXN. Activar únicamente con precios comerciales confirmados.
  // Formato: "Traslado programado": {base: importe, perKm: importe, minimum: importe}
  quoteRates: {},
  coverageAreas: [
    "Ciudad de México",
    "Estado de México",
    "Traslados foráneos con origen en CDMX"
  ]
};
