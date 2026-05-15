const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Dashboard y estadísticas
router.get('/dashboard', adminController.getDashboardStats);
router.get('/system-info', adminController.getSystemInfo);
router.get('/logs', adminController.getLogs);

// Gestión de Usuarios
router.get('/usuarios', adminController.getUsuarios);
// router.post('/usuarios', adminController.createUsuario); // No existe en controlador, se usa auth/register
router.get('/usuarios/:id', adminController.getUsuarioById);
router.put('/usuarios/:id', adminController.updateUsuario);
router.delete('/usuarios/:id', adminController.deleteUsuario);

// Gestión de otros módulos (placeholders por ahora, si el controlador tiene métodos para ellos)
// Por ahora solo usuarios como se vio en la tarea.

module.exports = router;
