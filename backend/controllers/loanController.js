import asyncHandler from 'express-async-handler';
import Loan from '../models/Loan.js';
import Book from '../models/Book.js';
import User from '../models/User.js';

// @desc    Create loan (borrow a book)
// @route   POST /api/loans
// @access  Private
export const createLoan = asyncHandler(async (req, res) => {
  const { bookId } = req.body;

  // Check if book exists
  const book = await Book.findById(bookId);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  // Check if book is available
  if (book.availableCopies <= 0) {
    res.status(400);
    throw new Error('Book is not available');
  }

  // Check if user already has an active loan for this book
  const existingLoan = await Loan.findOne({
    userId: req.user.id,
    bookId,
    status: 'active'
  });

  if (existingLoan) {
    res.status(400);
    throw new Error('You already have an active loan for this book');
  }

  // Create loan
  const loan = await Loan.create({
    userId: req.user.id,
    bookId
  });

  // Decrease available copies
  book.availableCopies -= 1;
  await book.save();

  await loan.populate('bookId', 'title author coverImage');
  await loan.populate('userId', 'email');

  res.status(201).json({
    success: true,
    data: loan
  });
});

// @desc    Get user loans
// @route   GET /api/loans
// @access  Private
export const getUserLoans = asyncHandler(async (req, res) => {
  const loans = await Loan.find({ userId: req.user.id })
    .populate('bookId', 'title author coverImage')
    .sort({ loanDate: -1 });

  res.json({
    success: true,
    count: loans.length,
    data: loans
  });
});

// @desc    Return book
// @route   PUT /api/loans/:id/return
// @access  Private
export const returnBook = asyncHandler(async (req, res) => {
  const loan = await Loan.findById(req.params.id);

  if (!loan) {
    res.status(404);
    throw new Error('Loan not found');
  }

  // Check if loan belongs to user
  if (loan.userId.toString() !== req.user.id.toString()) {
    res.status(403);
    throw new Error('Not authorized to return this loan');
  }

  // Check if already returned
  if (loan.status === 'returned') {
    res.status(400);
    throw new Error('Book already returned');
  }

  // Update loan
  loan.status = 'returned';
  loan.returnDate = new Date();
  await loan.save();

  // Increase available copies
  const book = await Book.findById(loan.bookId);
  if (book) {
    book.availableCopies += 1;
    await book.save();
  }

  await loan.populate('bookId', 'title author');

  res.json({
    success: true,
    data: loan
  });
});

// @desc    Get all loans (admin)
// @route   GET /api/loans/all
// @access  Private
export const getAllLoans = asyncHandler(async (req, res) => {
  const loans = await Loan.find()
    .populate('bookId', 'title author')
    .populate('userId', 'email')
    .sort({ loanDate: -1 });

  res.json({
    success: true,
    count: loans.length,
    data: loans
  });
});
