const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');

router.get('/', parentController.getAllParents);
router.post('/', parentController.createParent);
router.delete('/:id', parentController.deleteParent);
// Hubi in line-kan uu ku jiro
router.put('/:id', parentController.updateParent);

module.exports = router;