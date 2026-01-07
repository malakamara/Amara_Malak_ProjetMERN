import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import ReviewList from '../components/ReviewList'
import BookImage from '../components/BookImage'
import Swal from 'sweetalert2'
import { FaStar, FaEdit, FaTrash } from 'react-icons/fa'

const BookDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState(null)
  const [similarBooks, setSimilarBooks] = useState([])
  const [predictedCategory, setPredictedCategory] = useState(null)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [loadingAI, setLoadingAI] = useState(false)

  useEffect(() => {
    fetchBook()
    fetchReviews()
  }, [id])

  const fetchBook = async () => {
    try {
      const res = await api.get(`/book/${id}`)
      setBook(res.data.data)
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Livre non trouvé'
      })
      navigate('/accueil')
    } finally {
      setLoading(false)
    }
  }

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/book/${id}/reviews`)
      setReviews(res.data.data || [])
    } catch (error) {
      console.error('Error fetching reviews:', error)
    }
  }

  const handleBorrow = async () => {
    if (!isAuthenticated) {
      Swal.fire({
        icon: 'warning',
        title: 'Connexion requise',
        text: 'Veuillez vous connecter pour emprunter un livre'
      })
      navigate('/login')
      return
    }

    try {
      const res = await api.post('/loans', { bookId: id })
      Swal.fire({
        icon: 'success',
        title: 'Succès!',
        text: 'Livre emprunté avec succès'
      })
      fetchBook()
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.error || 'Impossible d\'emprunter ce livre'
      })
    }
  }

  const handleAddReview = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      Swal.fire({
        icon: 'warning',
        title: 'Connexion requise',
        text: 'Veuillez vous connecter pour ajouter un avis'
      })
      return
    }

    try {
      await api.post(`/book/${id}/reviews`, reviewForm)
      Swal.fire({
        icon: 'success',
        title: 'Succès!',
        text: 'Avis ajouté avec succès'
      })
      setReviewForm({ rating: 5, comment: '' })
      fetchReviews()
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.error || 'Impossible d\'ajouter l\'avis'
      })
    }
  }

  const generateSummary = async () => {
    if (!book?.description) return
    setLoadingAI(true)
    try {
      const res = await api.post('/ai/generate-summary', {
        description: book.description
      })
      setSummary(res.data.summary)
      Swal.fire({
        icon: 'success',
        title: 'Résumé généré!',
        html: `<p>${res.data.summary}</p>`,
        width: '600px'
      })
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de générer le résumé'
      })
    } finally {
      setLoadingAI(false)
    }
  }

  const getSimilarBooks = async () => {
    if (!book?.description) {
      Swal.fire({
        icon: 'warning',
        title: 'Description manquante',
        text: 'Ce livre n\'a pas de description'
      })
      return
    }
    setLoadingAI(true)
    try {
      console.log('Fetching similar books for:', book.description.substring(0, 50))
      const res = await api.post('/ai/similar-books', {
        description: book.description
      })
      console.log('Similar books response:', res.data)
      
      const books = res.data.similarBooks || []
      
      if (books.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'Livres similaires',
          text: 'Aucun livre similaire trouvé'
        })
        return
      }

      setSimilarBooks(books)
      Swal.fire({
        icon: 'info',
        title: 'Livres similaires',
        html: `<ul class="text-left mt-4 space-y-2">${books.map(b => `<li class="text-gray-700">• ${b}</li>`).join('')}</ul>`,
        width: '600px',
        confirmButtonText: 'Fermer'
      })
    } catch (error) {
      console.error('Error fetching similar books:', error)
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.error || 'Impossible de trouver des livres similaires'
      })
    } finally {
      setLoadingAI(false)
    }
  }

  const predictCategory = async () => {
    if (!book?.description) return
    setLoadingAI(true)
    try {
      const res = await api.post('/ai/predict-category', {
        description: book.description
      })
      setPredictedCategory(res.data.predictedCategory)
      Swal.fire({
        icon: 'success',
        title: 'Catégorie prédite',
        text: res.data.predictedCategory
      })
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Impossible de prédire la catégorie'
      })
    } finally {
      setLoadingAI(false)
    }
  }

  const handleEdit = () => {
    navigate(`/edit-book/${id}`)
  }

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'Êtes-vous sûr?',
      text: "Cette action est irréversible!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer!',
      cancelButtonText: 'Annuler'
    })

    if (result.isConfirmed) {
      try {
        await api.delete(`/book/${id}`)
        Swal.fire({
          icon: 'success',
          title: 'Supprimé!',
          text: 'Le livre a été supprimé avec succès'
        })
        navigate('/accueil')
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: error.response?.data?.error || 'Impossible de supprimer le livre'
        })
      }
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!book) return null

  return (
    <div className="container mx-auto px-4 py-4 max-w-5xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Book Image */}
        <div>
          <BookImage
            src={book.coverImage}
            alt={book.title}
            className="w-full h-64 rounded-lg shadow-lg object-cover"
          />
        </div>

        {/* Book Info */}
        <div>
          <h1 className="text-xl font-bold mb-2">{book.title}</h1>
          <p className="text-sm text-gray-600 mb-3">Par {book.author}</p>
          
          {book.categories && book.categories.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {book.categories.map((cat, idx) => (
                <span
                  key={idx}
                  className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs"
                >
                  {cat.name || cat}
                </span>
              ))}
            </div>
          )}

          <div className="mb-3">
            <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">{book.description}</p>
          </div>

          <div className="mb-3 text-xs text-gray-600 space-y-0.5">
            <p>Année de publication: {book.publishedYear || 'N/A'}</p>
            <p>ISBN: {book.isbn || 'N/A'}</p>
            <p>Exemplaires disponibles: {book.availableCopies || 0}</p>
          </div>

          {/* AI Features */}
          <div className="mb-3 space-y-1.5">
            <h3 className="text-sm font-semibold">Fonctionnalités IA:</h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={generateSummary}
                disabled={loadingAI}
                className="bg-purple-600 text-white px-3 py-1.5 rounded text-xs hover:bg-purple-700 disabled:opacity-50"
              >
                {loadingAI ? 'Chargement...' : 'Générer Résumé'}
              </button>
              <button
                onClick={getSimilarBooks}
                disabled={loadingAI}
                className="bg-green-600 text-white px-3 py-1.5 rounded text-xs hover:bg-green-700 disabled:opacity-50"
              >
                {loadingAI ? 'Chargement...' : 'Livres Similaires'}
              </button>
              <button
                onClick={predictCategory}
                disabled={loadingAI}
                className="bg-orange-600 text-white px-3 py-1.5 rounded text-xs hover:bg-orange-700 disabled:opacity-50"
              >
                {loadingAI ? 'Chargement...' : 'Prédire Catégorie'}
              </button>
            </div>
            {predictedCategory && (
              <p className="text-xs text-gray-600">
                Catégorie prédite: <span className="font-semibold">{predictedCategory}</span>
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-1.5">
            {book.availableCopies > 0 && (
              <button
                onClick={handleBorrow}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
              >
                Emprunter ce livre
              </button>
            )}
            
            {/* Edit and Delete Buttons (for authenticated users) */}
            {isAuthenticated && (
              <div className="flex space-x-2">
                <button
                  onClick={handleEdit}
                  className="flex-1 bg-yellow-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-yellow-700 transition flex items-center justify-center gap-1.5"
                >
                  <FaEdit className="text-xs" /> Modifier
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-red-700 transition flex items-center justify-center gap-1.5"
                >
                  <FaTrash className="text-xs" /> Supprimer
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-5">
        <h2 className="text-lg font-bold mb-3">Avis</h2>
        <ReviewList reviews={reviews} />

        {/* Add Review Form */}
        {isAuthenticated && (
          <div className="mt-5 bg-white p-4 rounded-lg shadow">
            <h3 className="text-base font-semibold mb-3">Ajouter un avis</h3>
            <form onSubmit={handleAddReview}>
              <div className="mb-3">
                <label className="block text-xs font-medium mb-1.5">Note</label>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating })}
                      className={`text-sm ${
                        rating <= reviewForm.rating
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    >
                      <FaStar />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-3">
                <label className="block text-xs font-medium mb-1.5">Commentaire</label>
                <textarea
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, comment: e.target.value })
                  }
                  required
                  minLength={10}
                  className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500"
                  rows="3"
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700"
              >
                Ajouter l'avis
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default BookDetails
