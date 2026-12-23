const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const { protect, authorize } = require('../middleware/auth');

// Macallinku wuxuu helayaa kaliya fasallada loo assign-gareeyay (Admin/Staff waxay helayaan dhammaan)
if (typeof classController.getMyClasses === 'function') {
    router.get('/my-classes', protect, classController.getMyClasses);
}

// Akhrinta fasallada (wuu u baahan yahay login)
router.get('/', protect, classController.getAllClasses);

// Abuuris, wax ka beddel, iyo tirtiris (Admin / Maamul oo keliya)
router.post('/', protect, authorize('admin', 'superadmin', 'director', 'headteacher'), classController.addClass);
router.put('/:id', protect, authorize('admin', 'superadmin', 'director', 'headteacher'), classController.updateClass);
router.delete('/:id', protect, authorize('admin', 'superadmin', 'director', 'headteacher'), classController.deleteClass);

module.exports = router;