const express = require('express');
const router = express.Router();
const diversionController = require('../controllers/diversionController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { check } = require('express-validator');

// Validaciones
const diversionValidation = [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('ubicacion', 'La ubicación es obligatoria').not().isEmpty()
];

// Rutas públicas
router.get('/', diversionController.getDiversion);
router.get('/:id', diversionController.getDiversionById);

// Rutas protegidas (Admin/Editor)
router.post('/', authenticateToken, diversionValidation, diversionController.createDiversion);
router.put('/:id', authenticateToken, diversionController.updateDiversion);
router.delete('/:id', authenticateToken, diversionController.deleteDiversion);

module.exports = router;
