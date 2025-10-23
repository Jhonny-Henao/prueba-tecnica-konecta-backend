const jwt = require('jsonwebtoken');
const db = require('../models');
const { createCaptcha, validateCaptcha } = require('../utils/captcha');
const { successResponse, errorResponse } = require('../utils/helpers');

/**
 * Genera un nuevo captcha
 * GET /api/auth/captcha
 */
const getCaptcha = async (req, res) => {
  try {
    const captcha = createCaptcha();
    
    return res.status(200).json(successResponse({
      code: captcha.code,
      token: captcha.token,
      expiresAt: captcha.expiresAt
    }, 'Captcha generado exitosamente'));
  } catch (error) {
    console.error('Error al generar captcha:', error);
    return res.status(500).json(errorResponse('Error al generar captcha', error));
  }
};

/**
 * Inicia sesión de usuario
 * POST /api/auth/login
 * Body: { email, password, captcha, captchaToken }
 */
const login = async (req, res) => {
  try {
    const { email, password, captcha, captchaToken } = req.body;

    // 1. Validar captcha
    const isCaptchaValid = validateCaptcha(captchaToken, captcha);
    if (!isCaptchaValid) {
      return res.status(400).json(errorResponse('Captcha inválido o expirado'));
    }

    // 2. Buscar usuario por email
    const user = await db.User.findOne({
      where: { email },
      include: [{
        model: db.Role,
        as: 'role',
        attributes: ['id', 'name']
      }]
    });

    if (!user) {
      return res.status(401).json(errorResponse('Credenciales inválidas'));
    }

    // 3. Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json(errorResponse('Credenciales inválidas'));
    }

    // 4. Generar token JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        roleId: user.role_id,
        roleName: user.role.name
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // 5. Preparar respuesta (sin password)
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: {
        id: user.role.id,
        name: user.role.name
      },
      createdAt: user.created_at
    };

    return res.status(200).json(successResponse({
      token,
      user: userData
    }, 'Inicio de sesión exitoso'));

  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json(errorResponse('Error al iniciar sesión', error));
  }
};

/**
 * Verifica si el token es válido
 * GET /api/auth/verify
 * Headers: Authorization: Bearer <token>
 */
const verifyToken = async (req, res) => {
  try {
    // El middleware verifyToken ya validó el token y agregó req.user
    return res.status(200).json(successResponse({
      user: req.user
    }, 'Token válido'));
  } catch (error) {
    console.error('Error al verificar token:', error);
    return res.status(500).json(errorResponse('Error al verificar token', error));
  }
};

/**
 * Cierra sesión (opcional - el frontend elimina el token)
 * POST /api/auth/logout
 */
const logout = async (req, res) => {
  try {
    // En una implementación con blacklist de tokens, aquí se agregaría el token a la lista negra
    return res.status(200).json(successResponse(null, 'Sesión cerrada exitosamente'));
  } catch (error) {
    console.error('Error en logout:', error);
    return res.status(500).json(errorResponse('Error al cerrar sesión', error));
  }
};

module.exports = {
  getCaptcha,
  login,
  verifyToken,
  logout
};