const express = require('express');
const router = express.Router();
const restauranteController = require('../controllers/restauranteController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { check } = require('express-validator');

// Validaciones
const restauranteValidation = [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('ubicacion', 'La ubicación es obligatoria').not().isEmpty()
];

// Rutas públicas
router.get('/', restauranteController.getRestaurantes);
router.get('/:id', restauranteController.getRestauranteById);

// Rutas protegidas (Admin/Editor)
router.post('/', authenticateToken, restauranteValidation, restauranteController.createRestaurante);
router.put('/:id', authenticateToken, restauranteController.updateRestaurante);
router.delete('/:id', authenticateToken, restauranteController.deleteRestaurante);

module.exports = router;
