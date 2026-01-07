import { Link } from 'react-router-dom'
import { FaBook, FaArrowRight } from 'react-icons/fa'

const Welcome = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="mb-6">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mb-4 mx-auto backdrop-blur-sm">
            <FaBook className="text-white text-4xl" />
          </div>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Bienvenue à notre
        </h1>
        <h2 className="text-3xl md:text-4xl font-bold text-blue-200 mb-6">
          Bibliothèque Numérique
        </h2>
        
        <p className="text-lg text-blue-100 max-w-xl mb-10 leading-relaxed">
          Découvrez une collection riche de livres. Recherchez, empruntez et partagez vos avis avec notre communauté de lecteurs.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/accueil"
            className="inline-flex items-center gap-2 bg-white text-blue-700 px-8 py-3 rounded-full font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
          >
            Explorer les livres
            <FaArrowRight />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-transparent border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white/10 transition-all"
          >
            Se connecter
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-blue-900 py-4 text-center">
        <p className="text-blue-300 text-sm">© 2026 Bibliothèque Numérique</p>
      </div>
    </div>
  )
}

export default Welcome
