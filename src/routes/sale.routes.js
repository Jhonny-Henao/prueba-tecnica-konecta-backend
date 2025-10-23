const express = require('express');
const router = express.Router();
const saleController = require('../controllers/saleController');
const { verifyToken } = require('../middlewares/auth');
const { isAdminOrAdvisor } = require('../middlewares/validateRole');
const { validateSale } = require('../middlewares/validators');

// Todas las rutas de ventas requieren autenticación
router.use(verifyToken, isAdminOrAdvisor);

/**
 * @route   GET /api/sales/catalogs
 * @desc    Obtener catálogos (productos, franquicias, estados)
 * @access  Private (Admin, Asesor)
 */
router.get('/catalogs', saleController.getCatalogs);

/**
 * @route   GET /api/sales/summary/total
 * @desc    Obtener sumatoria total de cupos
 * @access  Private (Admin, Asesor)
 */
router.get('/summary/total', saleController.getTotalQuota);

/**
 * @route   GET /api/sales
 * @desc    Obtener todas las ventas (filtradas por rol)
 * @access  Private (Admin, Asesor)
 */
router.get('/', saleController.getAllSales);

/**
 * @route   GET /api/sales/:id
 * @desc    Obtener una venta por ID
 * @access  Private (Admin, Asesor)
 */
router.get('/:id', saleController.getSaleById);

/**
 * @route   POST /api/sales
 * @desc    Crear nueva venta
 * @access  Private (Admin, Asesor)
 */
router.post('/', validateSale, saleController.createSale);

/**
 * @route   PUT /api/sales/:id
 * @desc    Actualizar venta
 * @access  Private (Admin, Asesor)
 */
router.put('/:id', saleController.updateSale);

/**
 * @route   DELETE /api/sales/:id
 * @desc    Eliminar venta
 * @access  Private (Admin, Asesor)
 */
router.delete('/:id', saleController.deleteSale);

module.exports = router;