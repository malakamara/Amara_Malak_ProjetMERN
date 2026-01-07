import { Link } from 'react-router-dom'
import { FaUser, FaStar, FaBookOpen, FaArrowRight } from 'react-icons/fa'
import BookImage from './BookImage'

const BookCard = ({ book }) => {
  return (
    <Link to={`/book/${book._id}`} className="block group">
      <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden border border-gray-100">
        {/* Image Container */}
        <div className="relative overflow-hidden">
        <BookImage
          src={book.coverImage}
          alt={book.title}
            className="w-full h-44 object-cover transition-transform duration-200 group-hover:scale-105"
        />
          
          {/* Availability Badge */}
          <div className={`absolute top-2 right-2 px-2 py-1 rounded-md text-xs font-medium ${
            book.availableCopies > 0 
              ? 'bg-emerald-500 text-white' 
              : 'bg-red-500 text-white'
          }`}>
            {book.availableCopies > 0 ? `${book.availableCopies} dispo` : 'Indispo'}
          </div>
        </div>
        
        {/* Content */}
        <div className="p-3">
          <h3 className="font-semibold text-gray-800 mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {book.title}
          </h3>
          
          <p className="text-gray-500 mb-1.5 flex items-center text-sm">
            <FaUser className="mr-1.5 text-blue-500 text-xs" />
            <span className="line-clamp-1">{book.author}</span>
          </p>
          
          <p className="text-gray-400 text-sm line-clamp-2 mb-2">
            {book.description}
          </p>
          
          {/* Categories */}
          {book.categories && book.categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {book.categories.slice(0, 2).map((cat, idx) => (
                <span
                  key={idx}
                  className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-md font-medium"
                >
                  {cat.name || cat}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

export default BookCard
