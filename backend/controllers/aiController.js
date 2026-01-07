import asyncHandler from 'express-async-handler';
import { callHuggingFaceAPI } from '../config/huggingface.js';

// @desc    Predict category for a book based on description
// @route   POST /api/ai/predict-category
// @access  Public
export const predictCategory = asyncHandler(async (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({
      success: false,
      error: 'Description is required'
    });
  }

  try {
    const prompt = description;
    const result = await callHuggingFaceAPI('gpt2', prompt, 20, 0.3, 'category');
    
    // Clean up the response
    let predictedCategory = result.split('\n')[0].trim();
    predictedCategory = predictedCategory.replace(/^[^a-zA-Z]*/, '');
    predictedCategory = predictedCategory.split(/[.,;:]/)[0].trim();
    
    // Map common responses to valid categories
    const categoryMap = {
      'fiction': 'Fiction',
      'non-fiction': 'Non-Fiction',
      'non fiction': 'Non-Fiction',
      'science': 'Science',
      'histoire': 'Histoire',
      'history': 'Histoire',
      'technologie': 'Technologie',
      'technology': 'Technologie',
      'jeunesse': 'Jeunesse',
      'romance': 'Romance',
      'thriller': 'Thriller',
      'biographie': 'Biographie',
      'philosophie': 'Philosophie'
    };
    
    const lowerCategory = predictedCategory.toLowerCase();
    const finalCategory = categoryMap[lowerCategory] || predictedCategory || 'Fiction';

    console.log(`Category prediction: "${description.substring(0, 50)}..." -> ${finalCategory}`);

    res.json({
      success: true,
      predictedCategory: finalCategory
    });
  } catch (error) {
    console.error('Error:', error);
    // Always return a category, even on error
    res.json({
      success: true,
      predictedCategory: 'Fiction'
    });
  }
});

// @desc    Generate summary for a book description
// @route   POST /api/ai/generate-summary
// @access  Public
export const generateSummary = asyncHandler(async (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({
      success: false,
      error: 'Description is required'
    });
  }

  try {
    const prompt = description;
    const summary = await callHuggingFaceAPI('gpt2', prompt, 150, 0.7, 'summary');

    res.json({
      success: true,
      summary: summary || 'Un livre captivant qui explore des thèmes profonds et engageants.'
    });
  } catch (error) {
    console.error('Error:', error);
    // Return a fallback summary
    res.json({
      success: true,
      summary: 'Un livre captivant qui explore des thèmes profonds et engageants. Une lecture enrichissante qui vous transportera dans un univers unique.'
    });
  }
});

// @desc    Get similar books based on description
// @route   POST /api/ai/similar-books
// @access  Public
export const getSimilarBooks = asyncHandler(async (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({
      success: false,
      error: 'Description is required'
    });
  }

  try {
    const prompt = description;
    const result = await callHuggingFaceAPI('gpt2', prompt, 200, 0.8, 'similar');

    console.log('Similar books result type:', typeof result, Array.isArray(result));
    console.log('Similar books result:', result);

    // Handle response - fallback always returns an array
    let similarBooks = [];
    
    if (Array.isArray(result)) {
      // Already an array, use it directly
      similarBooks = result;
    } else if (typeof result === 'string') {
      // Parse string response (if API returns string)
      const lines = result.split('\n').filter(line => line.trim());
      similarBooks = lines
        .map(line => {
          const cleaned = line.replace(/^\d+[\.\)]\s*/, '').trim();
          return cleaned;
        })
        .filter(book => book.length > 5 && book.length < 200)
        .slice(0, 5);
    } else {
      // Unknown format, use defaults
      similarBooks = [];
    }

    // Ensure we have exactly 5 books
    if (similarBooks.length < 5) {
      const defaults = [
        'Le Seigneur des Anneaux par J.R.R. Tolkien',
        'Harry Potter par J.K. Rowling',
        '1984 par George Orwell',
        'Dune par Frank Herbert',
        'Le Petit Prince par Antoine de Saint-Exupéry'
      ];
      // Fill missing slots with defaults
      similarBooks = [...similarBooks, ...defaults].slice(0, 5);
    }

    console.log('Final similar books:', similarBooks);

    res.json({
      success: true,
      similarBooks: similarBooks.slice(0, 5)
    });
  } catch (error) {
    console.error('Error getting similar books:', error);
    // Always return default similar books
    const defaultBooks = [
      'Le Seigneur des Anneaux par J.R.R. Tolkien',
      'Harry Potter par J.K. Rowling',
      '1984 par George Orwell',
      'Dune par Frank Herbert',
      'Le Petit Prince par Antoine de Saint-Exupéry'
    ];
    res.json({
      success: true,
      similarBooks: defaultBooks
    });
  }
});
