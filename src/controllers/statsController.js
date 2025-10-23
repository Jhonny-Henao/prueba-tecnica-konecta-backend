const db = require('../models');
const { successResponse, errorResponse } = require('../utils/helpers');
const { Op, fn, col, literal } = require('sequelize');

/**
 * Ventas por asesor
 * GET /api/stats/sales-by-advisor
 */
const getSalesByAdvisor = async (req, res) => {
  try {
    const stats = await db.Sale.findAll({
      attributes: [
        [fn('COUNT', col('Sale.id')), 'total_sales'],
        [fn('SUM', col('requested_quota')), 'total_quota']
      ],
      include: [{
        model: db.User,
        as: 'creator',
        attributes: ['id', 'name', 'email']
      }],
      group: ['creator.id', 'creator.name', 'creator.email'],
      order: [[fn('COUNT', col('Sale.id')), 'DESC']]
    });

    const formattedStats = stats.map(stat => ({
      advisor: {
        id: stat.creator.id,
        name: stat.creator.name,
        email: stat.creator.email
      },
      total_sales: parseInt(stat.dataValues.total_sales),
      total_quota: parseFloat(stat.dataValues.total_quota || 0),
      formatted_quota: new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
      }).format(stat.dataValues.total_quota || 0)
    }));

    return res.status(200).json(successResponse(formattedStats, 'Estadísticas por asesor obtenidas'));
  } catch (error) {
    console.error('Error al obtener estadísticas por asesor:', error);
    return res.status(500).json(errorResponse('Error al obtener estadísticas', error));
  }
};

/**
 * Cupos por producto
 * GET /api/stats/quotas-by-product
 */
const getQuotasByProduct = async (req, res) => {
  try {
    const stats = await db.Sale.findAll({
      attributes: [
        [fn('COUNT', col('Sale.id')), 'total_sales'],
        [fn('SUM', col('requested_quota')), 'total_quota'],
        [fn('AVG', col('requested_quota')), 'average_quota']
      ],
      include: [{
        model: db.Product,
        as: 'product',
        attributes: ['id', 'name', 'code']
      }],
      group: ['product.id', 'product.name', 'product.code'],
      order: [[fn('SUM', col('requested_quota')), 'DESC']]
    });

    const formattedStats = stats.map(stat => ({
      product: {
        id: stat.product.id,
        name: stat.product.name,
        code: stat.product.code
      },
      total_sales: parseInt(stat.dataValues.total_sales),
      total_quota: parseFloat(stat.dataValues.total_quota || 0),
      average_quota: parseFloat(stat.dataValues.average_quota || 0),
      formatted_total: new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
      }).format(stat.dataValues.total_quota || 0),
      formatted_average: new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
      }).format(stat.dataValues.average_quota || 0)
    }));

    return res.status(200).json(successResponse(formattedStats, 'Estadísticas por producto obtenidas'));
  } catch (error) {
    console.error('Error al obtener estadísticas por producto:', error);
    return res.status(500).json(errorResponse('Error al obtener estadísticas', error));
  }
};

/**
 * Ventas por fecha de creación
 * GET /api/stats/sales-by-date?period=day|month|year
 */
const getSalesByDate = async (req, res) => {
  try {
    const { period = 'day' } = req.query;

    let dateFormat;
    switch (period) {
      case 'month':
        dateFormat = 'YYYY-MM';
        break;
      case 'year':
        dateFormat = 'YYYY';
        break;
      default:
        dateFormat = 'YYYY-MM-DD';
    }

    const stats = await db.Sale.findAll({
      attributes: [
        [fn('DATE_TRUNC', period, col('created_at')), 'period'],
        [fn('COUNT', col('id')), 'total_sales'],
        [fn('SUM', col('requested_quota')), 'total_quota']
      ],
      group: [fn('DATE_TRUNC', period, col('created_at'))],
      order: [[fn('DATE_TRUNC', period, col('created_at')), 'DESC']],
      limit: 30
    });

    const formattedStats = stats.map(stat => ({
      period: stat.dataValues.period,
      total_sales: parseInt(stat.dataValues.total_sales),
      total_quota: parseFloat(stat.dataValues.total_quota || 0),
      formatted_quota: new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
      }).format(stat.dataValues.total_quota || 0)
    }));

    return res.status(200).json(successResponse(formattedStats, 'Estadísticas por fecha obtenidas'));
  } catch (error) {
    console.error('Error al obtener estadísticas por fecha:', error);
    return res.status(500).json(errorResponse('Error al obtener estadísticas', error));
  }
};

/**
 * Estadísticas por estado de venta
 * GET /api/stats/sales-by-status
 */
const getSalesByStatus = async (req, res) => {
  try {
    const stats = await db.Sale.findAll({
      attributes: [
        [fn('COUNT', col('Sale.id')), 'total_sales'],
        [fn('SUM', col('requested_quota')), 'total_quota']
      ],
      include: [{
        model: db.SaleStatus,
        as: 'status',
        attributes: ['id', 'name', 'code']
      }],
      group: ['status.id', 'status.name', 'status.code'],
      order: [['status', 'order', 'ASC']]
    });

    const formattedStats = stats.map(stat => ({
      status: {
        id: stat.status.id,
        name: stat.status.name,
        code: stat.status.code
      },
      total_sales: parseInt(stat.dataValues.total_sales),
      total_quota: parseFloat(stat.dataValues.total_quota || 0),
      formatted_quota: new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
      }).format(stat.dataValues.total_quota || 0)
    }));

    return res.status(200).json(successResponse(formattedStats, 'Estadísticas por estado obtenidas'));
  } catch (error) {
    console.error('Error al obtener estadísticas por estado:', error);
    return res.status(500).json(errorResponse('Error al obtener estadísticas', error));
  }
};

/**
 * Dashboard general con todas las estadísticas
 * GET /api/stats/dashboard
 */
const getDashboard = async (req, res) => {
  try {
    // Total de ventas
    const totalSales = await db.Sale.count();

    // Total de cupos
    const totalQuota = await db.Sale.sum('requested_quota') || 0;

    // Total de asesores activos (que tienen ventas)
    const activeAdvisors = await db.Sale.count({
      distinct: true,
      col: 'created_by_user_id'
    });

    // Promedio de cupo por venta
    const averageQuota = totalSales > 0 ? totalQuota / totalSales : 0;

    // Ventas del mes actual
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const salesThisMonth = await db.Sale.count({
      where: {
        created_at: {
          [Op.gte]: startOfMonth
        }
      }
    });

    return res.status(200).json(successResponse({
      total_sales: totalSales,
      total_quota: parseFloat(totalQuota),
      active_advisors: activeAdvisors,
      average_quota: parseFloat(averageQuota),
      sales_this_month: salesThisMonth,
      formatted: {
        total_quota: new Intl.NumberFormat('es-CO', {
          style: 'currency',
          currency: 'COP',
          minimumFractionDigits: 0
        }).format(totalQuota),
        average_quota: new Intl.NumberFormat('es-CO', {
          style: 'currency',
          currency: 'COP',
          minimumFractionDigits: 0
        }).format(averageQuota)
      }
    }, 'Dashboard obtenido exitosamente'));
  } catch (error) {
    console.error('Error al obtener dashboard:', error);
    return res.status(500).json(errorResponse('Error al obtener dashboard', error));
  }
};

module.exports = {
  getSalesByAdvisor,
  getQuotasByProduct,
  getSalesByDate,
  getSalesByStatus,
  getDashboard
};