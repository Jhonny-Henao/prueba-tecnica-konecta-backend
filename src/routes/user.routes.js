const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken } = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/validateRole');
const { validateCreateUser, validateUpdateUser } = require('../middlewares/validators');

// Todas las rutas de usuarios requieren autenticación y rol de administrador
router.use(verifyToken, isAdmin);

/**
 * @route   GET /api/users
 * @desc    Obtener todos los usuarios
 * @access  Private (Admin)
 */
router.get('/', userController.getAllUsers);

/**
 * @route   GET /api/users/:id
 * @desc    Obtener un usuario por ID
 * @access  Private (Admin)
 */
router.get('/:id', userController.getUserById);

/**
 * @route   POST /api/users
 * @desc    Crear nuevo usuario
 * @access  Private (Admin)
 */
router.post('/', validateCreateUser, userController.createUser);

/**
 * @route   PUT /api/users/:id
 * @desc    Actualizar usuario
 * @access  Private (Admin)
 */
router.put('/:id', validateUpdateUser, userController.updateUser);

/**
 * @route   DELETE /api/users/:id
 * @desc    Eliminar usuario
 * @access  Private (Admin)
 */
router.delete('/:id', userController.deleteUser);

module.exports = router;