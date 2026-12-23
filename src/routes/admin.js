const {Router} = require('express');
const { 
    createTimeBlock, listReservations 
} = require('../controllers/adminController');

const authenticate = require('../middlewares/auth');

const router = Router();

router.post('/timeblock', authenticate, createTimeBlock);
router.get('/reservations', authenticate, listReservations);

module.exports = router;