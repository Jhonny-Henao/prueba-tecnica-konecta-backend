const db = require('../models');
const bcrypt = require('bcryptjs');

async function initDatabase() {
  try {
    console.log('🔄 Conectando a la base de datos...');
    await db.sequelize.authenticate();
    console.log('✅ Conexión exitosa a PostgreSQL');

    console.log('🔄 Sincronizando modelos...');
    await db.sequelize.sync({ force: true }); // force: true elimina y recrea las tablas
    console.log('✅ Modelos sincronizados correctamente');

    console.log('🔄 Insertando datos iniciales...');

    // 1. Crear Roles
    const roles = await db.Role.bulkCreate([
      { name: 'Administrador' },
      { name: 'Asesor' }
    ]);
    console.log('✅ Roles creados');

    // 2. Crear Productos
    const products = await db.Product.bulkCreate([
      {
        name: 'Credito de Consumo',
        code: 'CREDIT_CONSUMO',
        requires_rate: true,
        requires_franchise: false
      },
      {
        name: 'Libranza Libre Inversión',
        code: 'LIBRANZA',
        requires_rate: true,
        requires_franchise: false
      },
      {
        name: 'Tarjeta de Credito',
        code: 'CREDIT_CARD',
        requires_rate: false,
        requires_franchise: true
      }
    ]);
    console.log('✅ Productos creados');

    // 3. Crear Franquicias
    const franchises = await db.Franchise.bulkCreate([
      { name: 'AMEX', code: 'AMEX' },
      { name: 'VISA', code: 'VISA' },
      { name: 'MASTERCARD', code: 'MASTERCARD' }
    ]);
    console.log('✅ Franquicias creadas');

    // 4. Crear Estados de Venta (Plus)
    const statuses = await db.SaleStatus.bulkCreate([
      { name: 'Abierto', code: 'OPEN', order: 1 },
      { name: 'En Proceso', code: 'IN_PROGRESS', order: 2 },
      { name: 'Finalizado', code: 'COMPLETED', order: 3 }
    ]);
    console.log('✅ Estados de venta creados');

    // 5. Crear Usuarios de prueba
    const adminRole = roles.find(r => r.name === 'Administrador');
    const advisorRole = roles.find(r => r.name === 'Asesor');

    const users = await db.User.bulkCreate([
      {
        name: 'Admin Principal',
        email: 'admin@banco.com',
        password: 'Admin123',
        role_id: adminRole.id
      },
      {
        name: 'Juan Pérez',
        email: 'juan.perez@banco.com',
        password: 'Asesor123',
        role_id: advisorRole.id
      },
      {
        name: 'María García',
        email: 'maria.garcia@banco.com',
        password: 'Asesor123',
        role_id: advisorRole.id
      }
    ]);
    console.log('✅ Usuarios de prueba creados');

    // 6. Crear algunas ventas de ejemplo
    const asesor1 = users.find(u => u.email === 'juan.perez@banco.com');
    const asesor2 = users.find(u => u.email === 'maria.garcia@banco.com');
    const creditoConsumo = products.find(p => p.code === 'CREDIT_CONSUMO');
    const tarjetaCredito = products.find(p => p.code === 'CREDIT_CARD');
    const visa = franchises.find(f => f.code === 'VISA');

    await db.Sale.bulkCreate([
      {
        product_id: creditoConsumo.id,
        requested_quota: 5000000,
        rate: 12.50,
        created_by_user_id: asesor1.id,
        updated_by_user_id: asesor1.id,
        status_id: statuses[0].id
      },
      {
        product_id: tarjetaCredito.id,
        requested_quota: 3000000,
        franchise_id: visa.id,
        created_by_user_id: asesor2.id,
        updated_by_user_id: asesor2.id,
        status_id: statuses[0].id
      }
    ]);
    console.log('✅ Ventas de ejemplo creadas');

    console.log('\n🎉 Base de datos inicializada correctamente!');
    console.log('\n📋 Usuarios de prueba:');
    console.log('   Admin: admin@banco.com / Admin123');
    console.log('   Asesor 1: juan.perez@banco.com / Asesor123');
    console.log('   Asesor 2: maria.garcia@banco.com / Asesor123');

  } catch (error) {
    console.error('❌ Error al inicializar la base de datos:', error);
  } finally {
    await db.sequelize.close();
  }
}

initDatabase();