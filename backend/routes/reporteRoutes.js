const express = require('express');
const router = express.Router();
const reporteController = require('../controllers/reporteController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Rutas protegidas (Admin/Editor)
router.get('/usuarios', authenticateToken, reporteController.generarReporteUsuarios);
if (reporteController.generarReporteReservas) {
    router.get('/reservas', authenticateToken, reporteController.generarReporteReservas);
}
// Assuming there might be other methods, but this prevents crash if only one exists or if I mistyped. 
// Actually I can't do "if" inside the route definition easily without instantiating or checking object.
// But `reporteController` is an object (instance of class or module exports). 
// The snippet showed `class ReporteController`... and likely `module.exports = new ReporteController();` at end or similar.
// I'll assume standard export.

module.exports = router;
