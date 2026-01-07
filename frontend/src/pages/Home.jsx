import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import BookCard from '../components/BookCard'
import { useAuth } from '../context/AuthContext'
import { FaSearch, FaBook, FaPlus, FaFilter, FaChevronLeft, FaChevronRight } from 'react-icons/fa'

const Home = () => {
  const { isAuthenticated } = useAuth()
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [search, categoryFilter, page])

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories')
      const fetchedCategories = res.data.data || res.data || []
      setCategories(fetchedCategories)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchBooks = async () => {
    try {
      setLoading(true)
      const params = {
        page,
        limit: 12,
        ...(search && { search }),
        ...(categoryFilter && { category: categoryFilter })
      }
      const res = await api.get('/book', { params })
      setBooks(res.data.data || [])
      setTotalPages(res.data.pages || 1)
      setTotal(res.data.total || 0)
    } catch (error) {
      console.error('Error fetching books:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    fetchBooks()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50">
      {/* Hero Section - Compact Blue Banner */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
        <div className="container mx-auto px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold truncate sm:whitespace-normal">
                Bienvenue dans la <span className="text-sky-200">Bibliothèque Numérique</span>
              </h1>
              <p className="text-blue-100 text-sm mt-1 hidden sm:block">
                Explorez nos différentes catégories de livres. Recherchez, empruntez et partagez vos avis !
              </p>
            </div>
            
            {isAuthenticated ? (
              <Link
                to="/addbook"
                className="flex-shrink-0 inline-flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-all duration-200 shadow-sm text-sm"
              >
                <FaPlus />
                <span className="hidden sm:inline">Ajouter livre</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex-shrink-0 inline-flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-all duration-200 shadow-sm text-sm"
              >
                Connexion
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-5 py-5">
        {/* Search and Filter Section */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-5 border border-gray-200">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher un livre..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all"
                />
              </div>
            </form>

            {/* Category Filter */}
            <div className="relative min-w-[200px]">
              <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all appearance-none bg-white cursor-pointer"
                disabled={categories.length === 0}
              >
                <option value="">
                  {categories.length === 0 ? 'Aucune catégorie' : 'Toutes les catégories'}
                </option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Stats */}
          <div className="mt-3 flex items-center gap-5 text-gray-500 text-sm">
            <div className="flex items-center gap-1.5">
              <FaBook className="text-blue-500" />
              <span><strong className="text-gray-700">{total}</strong> livres</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span><strong className="text-gray-700">{categories.length}</strong> catégories</span>
            </div>
          </div>
        </div>

        {/* Section Title */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
            {categoryFilter ? categoryFilter : 'Tous les livres'}
          </h2>
          {search && (
            <p className="text-gray-500 text-sm">
              Résultats pour "<span className="text-blue-600 font-medium">{search}</span>"
            </p>
          )}
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-12 h-12 border-3 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-3" />
            <p className="text-gray-500">Chargement...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Aucun livre trouvé</h3>
            <p className="text-gray-500 mb-4">Essayez de modifier vos critères de recherche</p>
            {isAuthenticated && (
              <Link
                to="/addbook"
                className="inline-flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                <FaPlus />
                Ajouter le premier livre
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:text-blue-600 transition-all border border-gray-200 text-sm"
                >
                  <FaChevronLeft />
                  Préc
                </button>
                
                <div className="flex items-center gap-1">
                  {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                    const pageNum = idx + 1
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                          page === pageNum
                            ? 'bg-blue-500 text-white'
                            : 'bg-white text-gray-600 hover:bg-blue-50 border border-gray-200'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:text-blue-600 transition-all border border-gray-200 text-sm"
                >
                  Suiv
                  <FaChevronRight />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Home
