import asyncHandler from 'express-async-handler';
import Book from '../models/Book.js';
import Review from '../models/Review.js';
import Loan from '../models/Loan.js';
import Category from '../models/Category.js';

// @desc    Get all books with filters and pagination
// @route   GET /api/books
// @access  Public
export const getBooks = asyncHandler(async (req, res) => {
  const { search, category, author, page = 1, limit = 10 } = req.query;
  
  // Build query
  const query = {};
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { author: { $regex: search, $options: 'i' } }
    ];
  }
  
  if (author) {
    query.author = { $regex: author, $options: 'i' };
  }
  
  if (category) {
    const categoryDoc = await Category.findOne({ name: { $regex: category, $options: 'i' } });
    if (categoryDoc) {
      query.categories = categoryDoc._id;
    }
  }

  // Pagination
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const books = await Book.find(query)
    .populate('categories', 'name')
    .limit(limitNum)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await Book.countDocuments(query);

  res.json({
    success: true,
    count: books.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: books
  });
});

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
export const getBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id)
    .populate('categories', 'name description');

  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  // Get reviews for this book
  const reviews = await Review.find({ bookId: book._id })
    .populate('userId', 'email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: {
      ...book.toObject(),
      reviews
    }
  });
});

// @desc    Create new book
// @route   POST /api/books
// @access  Private
export const createBook = asyncHandler(async (req, res) => {
  const { title, author, description, isbn, publishedYear, coverImage, availableCopies, categories } = req.body;

  // Check if ISBN already exists
  if (isbn) {
    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      res.status(400);
      throw new Error('Cet ISBN existe déjà. Un livre avec cet ISBN est déjà enregistré.');
    }
  }

  const book = await Book.create({
    title,
    author,
    description,
    isbn,
    publishedYear,
    coverImage,
    availableCopies: availableCopies || 1,
    categories: categories || []
  });

  await book.populate('categories', 'name');

  res.status(201).json({
    success: true,
    data: book
  });
});

// @desc    Update book (PUT - full update)
// @route   PUT /api/books/:id
// @access  Private
export const updateBook = asyncHandler(async (req, res) => {
  let book = await Book.findById(req.params.id);

  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  book = await Book.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('categories', 'name');

  res.json({
    success: true,
    data: book
  });
});

// @desc    Update book (PATCH - partial update)
// @route   PATCH /api/books/:id
// @access  Private
export const patchBook = asyncHandler(async (req, res) => {
  let book = await Book.findById(req.params.id);

  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  // Update only provided fields
  const allowedFields = ['title', 'author', 'description', 'isbn', 'publishedYear', 'coverImage', 'availableCopies', 'categories'];
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      book[field] = req.body[field];
    }
  });

  await book.save();
  await book.populate('categories', 'name');

  res.json({
    success: true,
    data: book
  });
});

// @desc    Delete book
// @route   DELETE /api/books/:id
// @access  Private
export const deleteBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);

  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  // Check for active loans
  const activeLoans = await Loan.find({ 
    bookId: book._id, 
    status: 'active' 
  });

  if (activeLoans.length > 0) {
    res.status(400);
    throw new Error('Cannot delete book with active loans');
  }

  await book.deleteOne();

  res.json({
    success: true,
    message: 'Book deleted successfully'
  });
});

// @desc    Add review to book
// @route   POST /api/books/:id/reviews
// @access  Private
export const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const bookId = req.params.id;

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

  await review.populate('userId', 'email');

  res.status(201).json({
    success: true,
    data: review
  });
});

// @desc    Get reviews for a book
// @route   GET /api/books/:id/reviews
// @access  Public
export const getBookReviews = asyncHandler(async (req, res) => {
  const bookId = req.params.id;

  const reviews = await Review.find({ bookId })
    .populate('userId', 'email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: reviews.length,
    data: reviews
  });
});
