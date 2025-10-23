const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { verifyToken } = require('../middlewares/auth');
const { isAdmin } = require('../middlewares/validateRole');

// Todas las rutas de estadísticas requieren autenticación y ser administrador
router.use(verifyToken, isAdmin);

/**
 * @route   GET /api/stats/dashboard
 * @desc    Obtener dashboard general
 * @access  Private (Admin)
 */
router.get('/dashboard', statsController.getDashboard);

/**
 * @route   GET /api/stats/sales-by-advisor
 * @desc    Obtener ventas por asesor
 * @access  Private (Admin)
 */
router.get('/sales-by-advisor', statsController.getSalesByAdvisor);

/**
 * @route   GET /api/stats/quotas-by-product
 * @desc    Obtener cupos por producto
 * @access  Private (Admin)
 */
router.get('/quotas-by-product', statsController.getQuotasByProduct);

/**
 * @route   GET /api/stats/sales-by-date
 * @desc    Obtener ventas por fecha
 * @access  Private (Admin)
 */
router.get('/sales-by-date', statsController.getSalesByDate);

/**
 * @route   GET /api/stats/sales-by-status
 * @desc    Obtener ventas por estado
 * @access  Private (Admin)
 */
router.get('/sales-by-status', statsController.getSalesByStatus);

module.exports = router;