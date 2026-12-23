const express = require('express');
const router = express.Router();
const adjustmentController = require('../controllers/examRoomAdjustmentController');

router.post('/', adjustmentController.createAdjustment);
router.get('/', adjustmentController.getAllAdjustments);
router.put('/:id', adjustmentController.updateAdjustment);
router.delete('/:id', adjustmentController.deleteAdjustment);

module.exports = router;