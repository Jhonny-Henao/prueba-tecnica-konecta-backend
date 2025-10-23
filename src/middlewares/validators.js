const { body, validationResult } = require('express-validator');

/**
 * Middleware para manejar errores de validación
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

/**
 * Validaciones para usuarios
 */
const validateUser = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 50 }).withMessage('El nombre no puede exceder 50 caracteres'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio')
    .isEmail().withMessage('Debe ser un correo electrónico válido')
    .isLength({ max: 50 }).withMessage('El correo no puede exceder 50 caracteres'),
  body('password')
    .optional()
    .isLength({ min: 6, max: 20 }).withMessage('La contraseña debe tener entre 6 y 20 caracteres'),
  body('role_id')
    .notEmpty().withMessage('El rol es obligatorio')
    .isInt().withMessage('El rol debe ser un número entero'),
  handleValidationErrors
];

/**
 * Validaciones para crear usuario (password obligatorio)
 */
const validateCreateUser = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 50 }).withMessage('El nombre no puede exceder 50 caracteres'),
  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio')
    .isEmail().withMessage('Debe ser un correo electrónico válido')
    .isLength({ max: 50 }).withMessage('El correo no puede exceder 50 caracteres'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria')
    .isLength({ min: 6, max: 20 }).withMessage('La contraseña debe tener entre 6 y 20 caracteres'),
  body('role_id')
    .notEmpty().withMessage('El rol es obligatorio')
    .isInt().withMessage('El rol debe ser un número entero'),
  handleValidationErrors
];

/**
 * Validaciones para actualizar usuario (password opcional)
 */
const validateUpdateUser = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('El nombre no puede estar vacío')
    .isLength({ max: 50 }).withMessage('El nombre no puede exceder 50 caracteres'),
  body('email')
    .optional()
    .trim()
    .notEmpty().withMessage('El correo electrónico no puede estar vacío')
    .isEmail().withMessage('Debe ser un correo electrónico válido')
    .isLength({ max: 50 }).withMessage('El correo no puede exceder 50 caracteres'),
  body('password')
    .optional()
    .isLength({ min: 6, max: 20 }).withMessage('La contraseña debe tener entre 6 y 20 caracteres'),
  body('role_id')
    .optional()
    .isInt().withMessage('El rol debe ser un número entero'),
  handleValidationErrors
];

/**
 * Validaciones para login
 */
const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio')
    .isEmail().withMessage('Debe ser un correo electrónico válido'),
  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria'),
  body('captcha')
    .notEmpty().withMessage('El captcha es obligatorio'),
  body('captchaToken')
    .notEmpty().withMessage('El token del captcha es obligatorio'),
  handleValidationErrors
];

/**
 * Validaciones para ventas
 */
const validateSale = [
  body('product_id')
    .notEmpty().withMessage('El producto es obligatorio')
    .isInt().withMessage('El producto debe ser un número entero'),
  body('requested_quota')
    .notEmpty().withMessage('El cupo solicitado es obligatorio')
    .isFloat({ min: 1 }).withMessage('El cupo solicitado debe ser mayor a 0'),
  body('franchise_id')
    .optional()
    .isInt().withMessage('La franquicia debe ser un número entero'),
  body('rate')
    .optional()
    .isFloat({ min: 0, max: 99.99 }).withMessage('La tasa debe estar entre 0 y 99.99'),
  handleValidationErrors
];

module.exports = {
  validateUser,
  validateCreateUser,
  validateUpdateUser,
  validateLogin,
  validateSale,
  handleValidationErrors
};