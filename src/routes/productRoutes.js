const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  getByCategory,
  createProduct,
  updateProduct,
  patchProduct,
  deleteProduct,
} = require('../controllers/productController');

// Rota de categoria antes de :id para não conflitar
router.get('/category/:category', getByCategory);

router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.patch('/:id', patchProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
