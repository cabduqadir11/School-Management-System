const express = require('express');
const router = express.Router();
const classSubjectController = require('../controllers/classSubjectController');
const { protect, authorize } = require('../middleware/auth');

const STAFF_ROLES = ['admin', 'superadmin', 'director', 'headteacher'];

// Macallinku wuxuu ku heli karaa fasallada loogu assign-gareeyay Assign Subject
if (typeof classSubjectController.getMyClasses === 'function') {
    router.get('/my-classes', protect, classSubjectController.getMyClasses);
}

// Akhrinta assign-yada
router.get('/', protect, classSubjectController.getAllClassSubjects);
router.get('/class/:classId', protect, classSubjectController.getSubjectsByClass);

// Abuuris, wax ka beddel, iyo tirtiris (Admin / Maamul oo keliya)
router.post('/assign', protect, authorize(...STAFF_ROLES), classSubjectController.assignSubject);
router.put('/:id', protect, authorize(...STAFF_ROLES), classSubjectController.updateClassSubject);
router.delete('/:id', protect, authorize(...STAFF_ROLES), classSubjectController.deleteClassSubject);

module.exports = router;