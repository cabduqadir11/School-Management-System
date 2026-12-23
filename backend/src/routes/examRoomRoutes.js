const express = require('express');
const router = express.Router();
const examRoomController = require('../controllers/examRoomController');

router.post('/', examRoomController.createRoom);
router.get('/', examRoomController.getAllRooms);
router.get('/:id', examRoomController.getRoomById);
router.put('/:id', examRoomController.updateRoom);
router.delete('/:id', examRoomController.deleteRoom);

module.exports = router;