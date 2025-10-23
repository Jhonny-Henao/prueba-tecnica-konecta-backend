/**
 * Formatea un número a formato de miles (1.000.000)
 * @param {number} value - Valor numérico
 * @returns {string} - Valor formateado
 */
const formatCurrency = (value) => {
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

/**
 * Convierte string de formato miles a número
 * @param {string} value - Valor en formato "1.000.000"
 * @returns {number} - Valor numérico
 */
const parseCurrency = (value) => {
  if (typeof value === 'number') return value;
  return parseFloat(value.replace(/\./g, '').replace(/,/g, '.'));
};

/**
 * Genera respuesta de éxito estandarizada
 * @param {*} data - Datos a devolver
 * @param {string} message - Mensaje opcional
 * @returns {Object} - Respuesta formateada
 */
const successResponse = (data, message = 'Operación exitosa') => {
  return {
    success: true,
    message,
    data
  };
};

/**
 * Genera respuesta de error estandarizada
 * @param {string} message - Mensaje de error
 * @param {*} error - Error opcional
 * @returns {Object} - Respuesta formateada
 */
const errorResponse = (message, error = null) => {
  const response = {
    success: false,
    message
  };
  if (error && process.env.NODE_ENV === 'development') {
    response.error = error.message || error;
  }
  return response;
};

/**
 * Sanitiza objeto para remover campos sensibles
 * @param {Object} obj - Objeto a sanitizar
 * @param {Array} fields - Campos a remover
 * @returns {Object} - Objeto sanitizado
 */
const sanitizeObject = (obj, fields = ['password']) => {
  const sanitized = { ...obj };
  fields.forEach(field => delete sanitized[field]);
  return sanitized;
};

module.exports = {
  formatCurrency,
  parseCurrency,
  successResponse,
  errorResponse,
  sanitizeObject
};