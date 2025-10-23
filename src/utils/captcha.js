//Captcha

const jwt = require('jsonwebtoken');

/**
 * Almacenamiento temporal de captchas en memoria
 * En producción, usar Redis o similar
 */
const captchaStore = new Map();

/**
 * Genera un código captcha aleatorio de 6 caracteres
 */
const generateCaptchaCode = () => {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluye caracteres confusos
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
};

/**
 * Crea un nuevo captcha
 * @returns {Object} - { code, token, expiresAt }
 */
const createCaptcha = () => {
  const code = generateCaptchaCode();
  const token = jwt.sign({ code }, process.env.JWT_SECRET, { expiresIn: '5m' });
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutos

  // Guardar en el store
  captchaStore.set(token, { code, expiresAt });

  // Limpiar captchas expirados cada vez que se crea uno nuevo
  cleanExpiredCaptchas();

  return { code, token, expiresAt };
};

/**
 * Valida un captcha
 * @param {string} token - Token del captcha
 * @param {string} userInput - Código ingresado por el usuario
 * @returns {boolean} - true si es válido, false si no
 */
const validateCaptcha = (token, userInput) => {
  try {
    // Verificar que el token existe en el store
    const storedCaptcha = captchaStore.get(token);
    
    if (!storedCaptcha) {
      return false;
    }

    // Verificar que no haya expirado
    if (Date.now() > storedCaptcha.expiresAt) {
      captchaStore.delete(token);
      return false;
    }

    // Verificar el código (case insensitive)
    const isValid = storedCaptcha.code.toUpperCase() === userInput.toUpperCase();

    // Si es válido, eliminar del store (un captcha solo se puede usar una vez)
    if (isValid) {
      captchaStore.delete(token);
    }

    return isValid;
  } catch (error) {
    console.error('Error al validar captcha:', error);
    return false;
  }
};

/**
 * Limpia captchas expirados del store
 */
const cleanExpiredCaptchas = () => {
  const now = Date.now();
  for (const [token, captcha] of captchaStore.entries()) {
    if (now > captcha.expiresAt) {
      captchaStore.delete(token);
    }
  }
};

// Limpiar captchas expirados cada 10 minutos
setInterval(cleanExpiredCaptchas, 10 * 60 * 1000);

module.exports = {
  createCaptcha,
  validateCaptcha
};