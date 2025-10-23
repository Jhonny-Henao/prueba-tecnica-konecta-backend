/**
 * Middleware para validar que el usuario tenga el rol requerido
 * @param {Array} allowedRoles - Array con los nombres de roles permitidos
 */
const validateRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // Verificar que el usuario esté autenticado
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuario no autenticado'
        });
      }

      // Verificar que el rol del usuario esté en los roles permitidos
      if (!allowedRoles.includes(req.user.roleName)) {
        return res.status(403).json({
          success: false,
          message: `Acceso denegado. Se requiere rol: ${allowedRoles.join(' o ')}`
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error al validar rol',
        error: error.message
      });
    }
  };
};

/**
 * Middleware específico para solo administradores
 */
const isAdmin = validateRole(['Administrador']);

/**
 * Middleware para administradores o asesores
 */
const isAdminOrAdvisor = validateRole(['Administrador', 'Asesor']);

module.exports = {
  validateRole,
  isAdmin,
  isAdminOrAdvisor
};