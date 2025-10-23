const db = require('../models');
const { successResponse, errorResponse } = require('../utils/helpers');
const { Op } = require('sequelize');

/**
 * Obtener todos los usuarios
 * GET /api/users
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await db.User.findAll({
      include: [{
        model: db.Role,
        as: 'role',
        attributes: ['id', 'name']
      }],
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']]
    });

    return res.status(200).json(successResponse(users, 'Usuarios obtenidos exitosamente'));
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return res.status(500).json(errorResponse('Error al obtener usuarios', error));
  }
};

/**
 * Obtener un usuario por ID
 * GET /api/users/:id
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await db.User.findByPk(id, {
      include: [{
        model: db.Role,
        as: 'role',
        attributes: ['id', 'name']
      }],
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json(errorResponse('Usuario no encontrado'));
    }

    return res.status(200).json(successResponse(user, 'Usuario obtenido exitosamente'));
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    return res.status(500).json(errorResponse('Error al obtener usuario', error));
  }
};

/**
 * Crear un nuevo usuario
 * POST /api/users
 * Body: { name, email, password, role_id }
 */
const createUser = async (req, res) => {
  try {
    const { name, email, password, role_id } = req.body;

    // Verificar si el email ya existe
    const existingUser = await db.User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json(errorResponse('El correo electrónico ya está registrado'));
    }

    // Verificar que el rol existe
    const role = await db.Role.findByPk(role_id);
    if (!role) {
      return res.status(400).json(errorResponse('El rol especificado no existe'));
    }

    // Crear usuario (el hook beforeCreate encripta la contraseña)
    const user = await db.User.create({
      name,
      email,
      password,
      role_id
    });

    // Obtener usuario creado con rol incluido
    const createdUser = await db.User.findByPk(user.id, {
      include: [{
        model: db.Role,
        as: 'role',
        attributes: ['id', 'name']
      }],
      attributes: { exclude: ['password'] }
    });

    return res.status(201).json(successResponse(createdUser, 'Usuario creado exitosamente'));
  } catch (error) {
    console.error('Error al crear usuario:', error);
    
    // Manejar errores de validación de Sequelize
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(e => e.message);
      return res.status(400).json(errorResponse('Errores de validación', messages));
    }
    
    return res.status(500).json(errorResponse('Error al crear usuario', error));
  }
};

/**
 * Actualizar un usuario
 * PUT /api/users/:id
 * Body: { name?, email?, password?, role_id? }
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role_id } = req.body;

    // Buscar usuario
    const user = await db.User.findByPk(id);
    if (!user) {
      return res.status(404).json(errorResponse('Usuario no encontrado'));
    }

    // Si se está actualizando el email, verificar que no exista
    if (email && email !== user.email) {
      const existingUser = await db.User.findOne({
        where: {
          email,
          id: { [Op.ne]: id }
        }
      });
      if (existingUser) {
        return res.status(400).json(errorResponse('El correo electrónico ya está registrado'));
      }
    }

    // Si se está actualizando el rol, verificar que existe
    if (role_id) {
      const role = await db.Role.findByPk(role_id);
      if (!role) {
        return res.status(400).json(errorResponse('El rol especificado no existe'));
      }
    }

    // Actualizar usuario (el hook beforeUpdate encripta la contraseña si cambió)
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) updateData.password = password;
    if (role_id) updateData.role_id = role_id;

    await user.update(updateData);

    // Obtener usuario actualizado con rol incluido
    const updatedUser = await db.User.findByPk(id, {
      include: [{
        model: db.Role,
        as: 'role',
        attributes: ['id', 'name']
      }],
      attributes: { exclude: ['password'] }
    });

    return res.status(200).json(successResponse(updatedUser, 'Usuario actualizado exitosamente'));
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(e => e.message);
      return res.status(400).json(errorResponse('Errores de validación', messages));
    }
    
    return res.status(500).json(errorResponse('Error al actualizar usuario', error));
  }
};

/**
 * Eliminar un usuario
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar usuario
    const user = await db.User.findByPk(id);
    if (!user) {
      return res.status(404).json(errorResponse('Usuario no encontrado'));
    }

    // No permitir eliminar el propio usuario
    if (parseInt(id) === req.user.id) {
      return res.status(400).json(errorResponse('No puedes eliminar tu propio usuario'));
    }

    // Eliminar usuario
    await user.destroy();

    return res.status(200).json(successResponse(null, 'Usuario eliminado exitosamente'));
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    return res.status(500).json(errorResponse('Error al eliminar usuario', error));
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};