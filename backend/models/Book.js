import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a book title'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'Please provide an author'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    minlength: [20, 'Description must be at least 20 characters'],
    trim: true
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true, // Allows multiple null/undefined values
    trim: true
  },
  publishedYear: {
    type: Number
  },
  coverImage: {
    type: String,
    trim: true
  },
  availableCopies: {
    type: Number,
    default: 1,
    min: 0
  },
  categories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }]
}, {
  timestamps: true
});

// Index for search
bookSchema.index({ title: 'text', author: 'text', description: 'text' });

const Book = mongoose.model('Book', bookSchema);

export default Book;
