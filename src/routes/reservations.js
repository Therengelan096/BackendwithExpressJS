const {Router} = require('express');
const reservationsController = require('../controllers/reservationController');
const authenticateToken = require('../middlewares/auth');

const router = Router();

router.post('/', authenticateToken, reservationsController.createReservation);
router.get('/:id', authenticateToken, reservationsController.getReservations);
router.put('/:id', authenticateToken, reservationsController.updateReservation);
router.delete('/:id', authenticateToken, reservationsController.deleteReservation);

module.exports = router;
