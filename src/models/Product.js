const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'El nombre del producto es obligatorio' }
      }
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'El código del producto es obligatorio' }
      }
    },
    requires_rate: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Indica si el producto requiere tasa (Crédito de Consumo, Libranza)'
    },
    requires_franchise: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Indica si el producto requiere franquicia (Tarjeta de Crédito)'
    }
  }, {
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Product;
};