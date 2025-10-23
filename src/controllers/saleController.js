const db = require('../models');
const { successResponse, errorResponse } = require('../utils/helpers');
const { Op } = require('sequelize');

/**
 * Obtener todas las ventas (filtradas por rol)
 * GET /api/sales
 * Admin ve todas, Asesor solo las suyas
 */
const getAllSales = async (req, res) => {
  try {
    const whereClause = {};
    
    // Si es Asesor, solo ver sus ventas
    if (req.user.roleName === 'Asesor') {
      whereClause.created_by_user_id = req.user.id;
    }

    const sales = await db.Sale.findAll({
      where: whereClause,
      include: [
        {
          model: db.Product,
          as: 'product',
          attributes: ['id', 'name', 'code']
        },
        {
          model: db.Franchise,
          as: 'franchise',
          attributes: ['id', 'name', 'code']
        },
        {
          model: db.User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          model: db.User,
          as: 'updater',
          attributes: ['id', 'name', 'email']
        },
        {
          model: db.SaleStatus,
          as: 'status',
          attributes: ['id', 'name', 'code']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return res.status(200).json(successResponse(sales, 'Ventas obtenidas exitosamente'));
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    return res.status(500).json(errorResponse('Error al obtener ventas', error));
  }
};

/**
 * Obtener una venta por ID
 * GET /api/sales/:id
 */
const getSaleById = async (req, res) => {
  try {
    const { id } = req.params;

    const sale = await db.Sale.findByPk(id, {
      include: [
        {
          model: db.Product,
          as: 'product',
          attributes: ['id', 'name', 'code', 'requires_rate', 'requires_franchise']
        },
        {
          model: db.Franchise,
          as: 'franchise',
          attributes: ['id', 'name', 'code']
        },
        {
          model: db.User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          model: db.User,
          as: 'updater',
          attributes: ['id', 'name', 'email']
        },
        {
          model: db.SaleStatus,
          as: 'status',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    if (!sale) {
      return res.status(404).json(errorResponse('Venta no encontrada'));
    }

    // Si es Asesor, verificar que sea su venta
    if (req.user.roleName === 'Asesor' && sale.created_by_user_id !== req.user.id) {
      return res.status(403).json(errorResponse('No tienes permiso para ver esta venta'));
    }

    return res.status(200).json(successResponse(sale, 'Venta obtenida exitosamente'));
  } catch (error) {
    console.error('Error al obtener venta:', error);
    return res.status(500).json(errorResponse('Error al obtener venta', error));
  }
};

/**
 * Crear una nueva venta
 * POST /api/sales
 * Body: { product_id, requested_quota, franchise_id?, rate? }
 */
const createSale = async (req, res) => {
  try {
    const { product_id, requested_quota, franchise_id, rate } = req.body;

    // Verificar que el producto existe
    const product = await db.Product.findByPk(product_id);
    if (!product) {
      return res.status(400).json(errorResponse('El producto especificado no existe'));
    }

    // Validar campos según el tipo de producto
    if (product.requires_franchise && !franchise_id) {
      return res.status(400).json(errorResponse('Este producto requiere franquicia'));
    }

    if (product.requires_rate && (!rate || rate <= 0)) {
      return res.status(400).json(errorResponse('Este producto requiere tasa de interés'));
    }

    // Si tiene franquicia, verificar que existe
    if (franchise_id) {
      const franchise = await db.Franchise.findByPk(franchise_id);
      if (!franchise) {
        return res.status(400).json(errorResponse('La franquicia especificada no existe'));
      }
    }

    // Obtener el estado "Abierto" por defecto
    const openStatus = await db.SaleStatus.findOne({ where: { code: 'OPEN' } });

    // Crear venta
    const sale = await db.Sale.create({
      product_id,
      requested_quota,
      franchise_id: franchise_id || null,
      rate: rate || null,
      created_by_user_id: req.user.id,
      updated_by_user_id: req.user.id,
      status_id: openStatus ? openStatus.id : 1
    });

    // Obtener venta creada con relaciones
    const createdSale = await db.Sale.findByPk(sale.id, {
      include: [
        {
          model: db.Product,
          as: 'product',
          attributes: ['id', 'name', 'code']
        },
        {
          model: db.Franchise,
          as: 'franchise',
          attributes: ['id', 'name', 'code']
        },
        {
          model: db.User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          model: db.SaleStatus,
          as: 'status',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    return res.status(201).json(successResponse(createdSale, 'Venta creada exitosamente'));
  } catch (error) {
    console.error('Error al crear venta:', error);
    
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(e => e.message);
      return res.status(400).json(errorResponse('Errores de validación', messages));
    }
    
    return res.status(500).json(errorResponse('Error al crear venta', error));
  }
};

/**
 * Actualizar una venta
 * PUT /api/sales/:id
 * Body: { product_id?, requested_quota?, franchise_id?, rate?, status_id? }
 */
const updateSale = async (req, res) => {
  try {
    const { id } = req.params;
    const { product_id, requested_quota, franchise_id, rate, status_id } = req.body;

    // Buscar venta
    const sale = await db.Sale.findByPk(id);
    if (!sale) {
      return res.status(404).json(errorResponse('Venta no encontrada'));
    }

    // Si es Asesor, verificar que sea su venta
    if (req.user.roleName === 'Asesor' && sale.created_by_user_id !== req.user.id) {
      return res.status(403).json(errorResponse('No tienes permiso para actualizar esta venta'));
    }

    // Si se actualiza el producto, verificar validaciones
    let productToValidate = null;
    if (product_id) {
      productToValidate = await db.Product.findByPk(product_id);
      if (!productToValidate) {
        return res.status(400).json(errorResponse('El producto especificado no existe'));
      }
    } else {
      // Si no se actualiza el producto, usar el actual para validaciones
      productToValidate = await db.Product.findByPk(sale.product_id);
    }

    // Validar campos según el tipo de producto
    const newFranchiseId = franchise_id !== undefined ? franchise_id : sale.franchise_id;
    const newRate = rate !== undefined ? rate : sale.rate;

    if (productToValidate.requires_franchise && !newFranchiseId) {
      return res.status(400).json(errorResponse('Este producto requiere franquicia'));
    }

    if (productToValidate.requires_rate && (!newRate || newRate <= 0)) {
      return res.status(400).json(errorResponse('Este producto requiere tasa de interés'));
    }

    // Si se actualiza la franquicia, verificar que existe
    if (franchise_id) {
      const franchise = await db.Franchise.findByPk(franchise_id);
      if (!franchise) {
        return res.status(400).json(errorResponse('La franquicia especificada no existe'));
      }
    }

    // Si se actualiza el estado, verificar que existe
    if (status_id) {
      const status = await db.SaleStatus.findByPk(status_id);
      if (!status) {
        return res.status(400).json(errorResponse('El estado especificado no existe'));
      }
    }

    // Preparar datos de actualización
    const updateData = {
      updated_by_user_id: req.user.id
    };

    if (product_id !== undefined) updateData.product_id = product_id;
    if (requested_quota !== undefined) updateData.requested_quota = requested_quota;
    if (franchise_id !== undefined) updateData.franchise_id = franchise_id;
    if (rate !== undefined) updateData.rate = rate;
    
    // Si se actualiza el estado, registrar fecha y usuario
    if (status_id !== undefined && status_id !== sale.status_id) {
      updateData.status_id = status_id;
      updateData.status_changed_at = new Date();
      updateData.status_changed_by_user_id = req.user.id;
    }

    // Actualizar venta
    await sale.update(updateData);

    // Obtener venta actualizada con relaciones
    const updatedSale = await db.Sale.findByPk(id, {
      include: [
        {
          model: db.Product,
          as: 'product',
          attributes: ['id', 'name', 'code']
        },
        {
          model: db.Franchise,
          as: 'franchise',
          attributes: ['id', 'name', 'code']
        },
        {
          model: db.User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          model: db.User,
          as: 'updater',
          attributes: ['id', 'name', 'email']
        },
        {
          model: db.SaleStatus,
          as: 'status',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    return res.status(200).json(successResponse(updatedSale, 'Venta actualizada exitosamente'));
  } catch (error) {
    console.error('Error al actualizar venta:', error);
    
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(e => e.message);
      return res.status(400).json(errorResponse('Errores de validación', messages));
    }
    
    return res.status(500).json(errorResponse('Error al actualizar venta', error));
  }
};

/**
 * Eliminar una venta
 * DELETE /api/sales/:id
 */
const deleteSale = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar venta
    const sale = await db.Sale.findByPk(id);
    if (!sale) {
      return res.status(404).json(errorResponse('Venta no encontrada'));
    }

    // Si es Asesor, verificar que sea su venta
    if (req.user.roleName === 'Asesor' && sale.created_by_user_id !== req.user.id) {
      return res.status(403).json(errorResponse('No tienes permiso para eliminar esta venta'));
    }

    // Eliminar venta
    await sale.destroy();

    return res.status(200).json(successResponse(null, 'Venta eliminada exitosamente'));
  } catch (error) {
    console.error('Error al eliminar venta:', error);
    return res.status(500).json(errorResponse('Error al eliminar venta', error));
  }
};

/**
 * Obtener sumatoria total de cupos solicitados
 * GET /api/sales/summary/total
 */
const getTotalQuota = async (req, res) => {
  try {
    const whereClause = {};
    
    // Si es Asesor, solo sumar sus ventas
    if (req.user.roleName === 'Asesor') {
      whereClause.created_by_user_id = req.user.id;
    }

    const result = await db.Sale.sum('requested_quota', { where: whereClause });
    const total = result || 0;

    return res.status(200).json(successResponse({
      total: parseFloat(total),
      formatted: new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
      }).format(total)
    }, 'Total calculado exitosamente'));
  } catch (error) {
    console.error('Error al calcular total:', error);
    return res.status(500).json(errorResponse('Error al calcular total', error));
  }
};

/**
 * Obtener catálogos para formulario de ventas
 * GET /api/sales/catalogs
 */
const getCatalogs = async (req, res) => {
  try {
    const products = await db.Product.findAll({
      attributes: ['id', 'name', 'code', 'requires_rate', 'requires_franchise'],
      order: [['name', 'ASC']]
    });

    const franchises = await db.Franchise.findAll({
      attributes: ['id', 'name', 'code'],
      order: [['name', 'ASC']]
    });

    const statuses = await db.SaleStatus.findAll({
      attributes: ['id', 'name', 'code', 'order'],
      order: [['order', 'ASC']]
    });

    return res.status(200).json(successResponse({
      products,
      franchises,
      statuses
    }, 'Catálogos obtenidos exitosamente'));
  } catch (error) {
    console.error('Error al obtener catálogos:', error);
    return res.status(500).json(errorResponse('Error al obtener catálogos', error));
  }
};

module.exports = {
  getAllSales,
  getSaleById,
  createSale,
  updateSale,
  deleteSale,
  getTotalQuota,
  getCatalogs
};