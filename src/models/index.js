// # Inicialización de Sequelize

const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Crear instancia de Sequelize
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool,
    define: dbConfig.define
  }
);

// Importar modelos
const Role = require('./Role')(sequelize);
const User = require('./User')(sequelize);
const Product = require('./Product')(sequelize);
const Franchise = require('./Franchise')(sequelize);
const Sale = require('./Sale')(sequelize);
const SaleStatus = require('./SaleStatus')(sequelize);

// Definir relaciones
// User - Role
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });

// Sale - User (quien crea)
Sale.belongsTo(User, { foreignKey: 'created_by_user_id', as: 'creator' });
User.hasMany(Sale, { foreignKey: 'created_by_user_id', as: 'created_sales' });

// Sale - User (quien actualiza)
Sale.belongsTo(User, { foreignKey: 'updated_by_user_id', as: 'updater' });
User.hasMany(Sale, { foreignKey: 'updated_by_user_id', as: 'updated_sales' });

// Sale - Product
Sale.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Product.hasMany(Sale, { foreignKey: 'product_id', as: 'sales' });

// Sale - Franchise (opcional para tarjetas de crédito)
Sale.belongsTo(Franchise, { foreignKey: 'franchise_id', as: 'franchise' });
Franchise.hasMany(Sale, { foreignKey: 'franchise_id', as: 'sales' });

// Sale - SaleStatus (opcional para el plus)
Sale.belongsTo(SaleStatus, { foreignKey: 'status_id', as: 'status' });
SaleStatus.hasMany(Sale, { foreignKey: 'status_id', as: 'sales' });

// Exportar modelos y sequelize
const db = {
  sequelize,
  Sequelize,
  Role,
  User,
  Product,
  Franchise,
  Sale,
  SaleStatus
};

module.exports = db;