import express from 'express';
import {
  predictCategory,
  generateSummary,
  getSimilarBooks
} from '../controllers/aiController.js';

const router = express.Router();

router.post('/predict-category', predictCategory);
router.post('/generate-summary', generateSummary);
router.post('/similar-books', getSimilarBooks);

export default router;
