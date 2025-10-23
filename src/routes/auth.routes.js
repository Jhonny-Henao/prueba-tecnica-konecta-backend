const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/auth');
const { validateLogin } = require('../middlewares/validators');

/**
 * @route   GET /api/auth/captcha
 * @desc    Generar nuevo captcha
 * @access  Public
 */
router.get('/captcha', authController.getCaptcha);

/**
 * @route   POST /api/auth/login
 * @desc    Iniciar sesión
 * @access  Public
 */
router.post('/login', validateLogin, authController.login);

/**
 * @route   GET /api/auth/verify
 * @desc    Verificar token válido
 * @access  Private
 */
router.get('/verify', verifyToken, authController.verifyToken);

/**
 * @route   POST /api/auth/logout
 * @desc    Cerrar sesión
 * @access  Private
 */
router.post('/logout', verifyToken, authController.logout);

module.exports = router;