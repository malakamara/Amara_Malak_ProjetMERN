import asyncHandler from 'express-async-handler';
import Review from '../models/Review.js';
import Book from '../models/Book.js';

// @desc    Get all reviews
// @route   GET /api/reviews
// @access  Public
export const getReviews = asyncHandler(async (req, res) => {
  const { bookId, userId } = req.query;
  
  const query = {};
  if (bookId) query.bookId = bookId;
  if (userId) query.userId = userId;

  const reviews = await Review.find(query)
    .populate('bookId', 'title author')
    .populate('userId', 'email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: reviews.length,
    data: reviews
  });
});

// @desc    Get single review by ID
// @route   GET /api/reviews/:id
// @access  Public
export const getReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id)
    .populate('bookId', 'title author')
    .populate('userId', 'email');

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  res.json({
    success: true,
    data: review
  });
});

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private
export const createReview = asyncHandler(async (req, res) => {
  const { bookId, rating, comment } = req.body;

  // Check if book exists
  const book = await Book.findById(bookId);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  // Check if user already reviewed this book
  const existingReview = await Review.findOne({
    bookId,
    userId: req.user.id
  });

  if (existingReview) {
    res.status(400);
    throw new Error('You have already reviewed this book');
  }

  const review = await Review.create({
    bookId,
    userId: req.user.id,
    rating,
    comment
  });

  await review.populate('bookId', 'title author');
  await review.populate('userId', 'email');

  res.status(201).json({
    success: true,
    data: review
  });
});

// @desc    Update review
// @route   PATCH /api/reviews/:id
// @access  Private
export const updateReview = asyncHandler(async (req, res) => {
  let review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Check if review belongs to user
  if (review.userId.toString() !== req.user.id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this review');
  }

  // Update only provided fields
  const { rating, comment } = req.body;
  if (rating !== undefined) review.rating = rating;
  if (comment !== undefined) review.comment = comment;

  await review.save();
  await review.populate('bookId', 'title author');
  await review.populate('userId', 'email');

  res.json({
    success: true,
    data: review
  });
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Check if review belongs to user
  if (review.userId.toString() !== req.user.id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this review');
  }

  await review.deleteOne();

  res.json({
    success: true,
    message: 'Review deleted successfully'
  });
});
