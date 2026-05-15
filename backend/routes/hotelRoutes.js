const express = require('express');
const router = express.Router();
const hotelController = require('../controllers/hotelController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { check } = require('express-validator');

// Validaciones
const hotelValidation = [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('ubicacion', 'La ubicación es obligatoria').not().isEmpty()
];

// Rutas públicas
router.get('/', hotelController.getHoteles);
router.get('/:id', hotelController.getHotelById);

// Rutas protegidas (Admin/Editor)
router.post('/', authenticateToken, hotelValidation, hotelController.createHotel);
router.put('/:id', authenticateToken, hotelController.updateHotel);
router.delete('/:id', authenticateToken, hotelController.deleteHotel);

module.exports = router;
