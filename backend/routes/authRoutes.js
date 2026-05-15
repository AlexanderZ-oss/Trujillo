const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Validaciones
const registerValidation = [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('email', 'El email debe ser válido').isEmail(),
    check('password', 'La contraseña debe tener al menos 6 caracteres').isLength({ min: 6 })
];

const loginValidation = [
    check('email', 'El email es obligatorio').isEmail(),
    check('password', 'La contraseña es obligatoria').exists()
];

// Rutas públicas
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
// router.post('/forgot-password', authController.forgotPassword);
// router.post('/reset-password', authController.resetPassword);

// Rutas protegidas
router.get('/me', authenticateToken, authController.getCurrentUser);
router.post('/logout', authenticateToken, authController.logout);
// router.post('/change-password', authenticateToken, authController.changePassword);
// router.put('/update-profile', authenticateToken, authController.updateProfile);
// router.get('/validate-token', authenticateToken, authController.validateToken);

module.exports = router;
