import express from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  patchCategory,
  deleteCategory,
  getCategoryBooks
} from '../controllers/categoryController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCategories);
router.get('/:id', getCategory);
router.get('/:id/book', getCategoryBooks);
router.post('/', protect, createCategory);
router.put('/:id', protect, updateCategory);
router.patch('/:id', protect, patchCategory);
router.delete('/:id', protect, deleteCategory);

export default router;
