const express = require('express');
const router = express.Router();
const MessageController = require('../controllers/messageController');

router.post('/send', MessageController.sendMessage);
router.get('/inbox', MessageController.getInbox);
router.get('/fees-report', MessageController.getFeesReports);
router.get('/student-report', MessageController.getStudentReports);

// **CUSUB: Routes-ka Update iyo Delete**
router.put('/update/:id', MessageController.updateMessage);
router.delete('/delete/:id', MessageController.deleteMessage);

module.exports = router;