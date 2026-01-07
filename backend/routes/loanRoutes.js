import express from 'express';
import {
  createLoan,
  getUserLoans,
  returnBook,
  getAllLoans
} from '../controllers/loanController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createLoan);
router.get('/', protect, getUserLoans);
router.put('/:id/return', protect, returnBook);
router.get('/all', protect, getAllLoans);

export default router;
