const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Franchise = sequelize.define('Franchise', {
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
        notEmpty: { msg: 'El nombre de la franquicia es obligatorio' }
      }
    },
    code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'El código de la franquicia es obligatorio' }
      }
    }
  }, {
    tableName: 'franchises',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Franchise;
};