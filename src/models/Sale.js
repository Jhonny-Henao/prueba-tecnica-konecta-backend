const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Sale = sequelize.define('Sale', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    requested_quota: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      validate: {
        min: { args: [0], msg: 'El cupo solicitado debe ser mayor a 0' }
      },
      comment: 'Cupo solicitado en formato decimal'
    },
    franchise_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'franchises',
        key: 'id'
      },
      comment: 'Obligatorio solo si el producto es Tarjeta de Crédito'
    },
    rate: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
      validate: {
        min: { args: [0], msg: 'La tasa debe ser mayor o igual a 0' },
        max: { args: [99.99], msg: 'La tasa no puede superar 99.99' }
      },
      comment: 'Tasa de interés (ej: 10.58). Obligatorio para Crédito de Consumo y Libranza'
    },
    created_by_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'Usuario que creó la venta'
    },
    updated_by_user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'Usuario que actualizó la venta por última vez'
    },
    status_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1,
      references: {
        model: 'sale_statuses',
        key: 'id'
      },
      comment: 'Estado de la venta (Plus: Abierto, En Proceso, Finalizado)'
    },
    status_changed_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Fecha de último cambio de estado'
    },
    status_changed_by_user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'Usuario que cambió el estado por última vez'
    }
  }, {
    tableName: 'sales',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Sale;
};