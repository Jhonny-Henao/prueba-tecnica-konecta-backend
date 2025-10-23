const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'El nombre es obligatorio' },
        len: { args: [1, 50], msg: 'El nombre debe tener entre 1 y 50 caracteres' }
      }
    },
    email: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: { msg: 'El correo electrónico ya está registrado' },
      validate: {
        notEmpty: { msg: 'El correo electrónico es obligatorio' },
        isEmail: { msg: 'Debe ser un correo electrónico válido' },
        len: { args: [1, 50], msg: 'El correo debe tener entre 1 y 50 caracteres' }
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'La contraseña es obligatoria' }
      }
    },
    role_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'roles',
        key: 'id'
      }
    }
  }, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
      // Encriptar contraseña antes de crear
      beforeCreate: async (user) => {
        // Solo encriptar si la contraseña NO está ya encriptada
        // Verificar si empieza con $2a$, $2b$ o $2y$ (formatos de bcrypt)
        if (user.password && !user.password.match(/^\$2[aby]\$/)) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      // Encriptar contraseña antes de actualizar
      beforeUpdate: async (user) => {
        // Solo encriptar si cambió Y no está ya encriptada
        if (user.changed('password') && !user.password.match(/^\$2[aby]\$/)) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      }
    }
  });

  // Método para comparar contraseñas
  User.prototype.comparePassword = async function(candidatePassword) {
    try {
      // Si la contraseña guardada es un hash de bcrypt ($2a$, $2b$ o $2y$)
      if (this.password.match(/^\$2[aby]\$/)) {
        return await bcrypt.compare(candidatePassword, this.password);
      }
      
      // Si NO está encriptada (usuarios de prueba antiguos)
      return candidatePassword === this.password;
    } catch (error) {
      console.error('Error al comparar contraseña:', error);
      return false;
    }
  };

  return User;
};