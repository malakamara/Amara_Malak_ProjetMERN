import express from 'express';
import {
  getBooks,
  getBook,
  createBook,
  updateBook,
  patchBook,
  deleteBook,
  addReview,
  getBookReviews
} from '../controllers/bookController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getBooks);
router.get('/:id', getBook);
router.post('/', protect, createBook);
router.put('/:id', protect, updateBook);
router.patch('/:id', protect, patchBook);
router.delete('/:id', protect, deleteBook);
router.post('/:id/reviews', protect, addReview);
router.get('/:id/reviews', getBookReviews);

export default router;
