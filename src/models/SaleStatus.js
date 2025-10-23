const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SaleStatus = sequelize.define('SaleStatus', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'El nombre del estado es obligatorio' }
      }
    },
    code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'El código del estado es obligatorio' }
      }
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Orden del estado (1: Abierto, 2: En Proceso, 3: Finalizado)'
    }
  }, {
    tableName: 'sale_statuses',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return SaleStatus;
};