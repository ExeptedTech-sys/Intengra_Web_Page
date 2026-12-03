/* Solo datos PUBLICOS. No colocar claves privadas, credenciales ni datos de pacientes. */
window.INTENGRA = {
  domain: 'https://intengra.lat/', // dominio configurado; validar HTTPS al publicar
  coverage: '', // cobertura REAL confirmada
  legalName: '', legalAddress: '', arcoContact: '', legalExtra: '', legalApproved: false,
  // Tarifas finales con impuestos incluidos, aprobadas por el responsable y revisadas conforme a topes locales.
  // Deben corresponder a traslados programados; no se estiman emergencias.
  ratesApproved: false,
  rates: {local: null, foraneo: null}, // ejemplo de estructura: {base: NUMERO, perKm: NUMERO, maxTotal: NUMERO, maxKm: NUMERO}; no inventar precios
  adsId: '', // AW-123456789
  adsLabels: {call_click:'', whatsapp_click:'', quote_whatsapp:''} // etiquetas opcionales de MICROconversiones; nunca usar ubicación como conversión
};
