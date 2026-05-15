const express = require('express');
const router = express.Router();
const actividadController = require('../controllers/actividadController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { check } = require('express-validator');

// Validaciones
const actividadValidation = [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('ubicacion', 'La ubicación es obligatoria').not().isEmpty()
];

// Rutas públicas
router.get('/', actividadController.getActividades);
router.get('/:id', actividadController.getActividadById);

// Rutas protegidas (Admin/Editor)
router.post('/', authenticateToken, actividadValidation, actividadController.createActividad);
router.put('/:id', authenticateToken, actividadController.updateActividad);
router.delete('/:id', authenticateToken, actividadController.deleteActividad);

module.exports = router;
