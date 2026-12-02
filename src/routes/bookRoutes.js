const { Router } = require('express');
const controller = require('../controllers/bookController');

const router = Router();

router.get('/stats', controller.getBookStats);
router.get('/', controller.listBooks);
router.get('/:id', controller.getBookById);
router.post('/', controller.createBook);
router.put('/:id', controller.updateBook);
router.delete('/:id', controller.deleteBook);

module.exports = router;
