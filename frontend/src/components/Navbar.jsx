import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FaBook, FaUser, FaSignOutAlt, FaSignInAlt, FaHome } from 'react-icons/fa'

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow">
      <div className="container mx-auto px-5 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/accueil" className="flex items-center space-x-2 text-xl font-semibold hover:opacity-90 transition-opacity">
            <div className="bg-white/20 p-2 rounded-lg">
              <FaBook className="text-lg" />
            </div>
            <span className="hidden sm:block text-white">
              Bibliothèque
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-2 md:space-x-4">
            <Link 
              to="/accueil" 
              className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-white/15 transition-all"
            >
              <FaHome />
              <span className="hidden md:block">Accueil</span>
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link 
                  to="/profile" 
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-white/15 transition-all"
                >
                  <FaUser />
                  <span className="hidden md:block">Profil</span>
                </Link>
                
                {/* Badge Utilisateur */}
                <div className="flex items-center space-x-2 bg-white/15 px-4 py-2 rounded-lg">
                  <div className="w-7 h-7 bg-blue-200 rounded-full flex items-center justify-center font-semibold text-sm text-blue-800">
                    {user?.profile?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden lg:block">
                    {user?.profile?.firstName || user?.email?.split('@')[0] || 'User'}
                  </span>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500/80 hover:bg-red-500 rounded-lg transition-all"
                >
                  <FaSignOutAlt />
                  <span className="hidden md:block">Déconnexion</span>
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="flex items-center space-x-2 px-5 py-2 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-all"
                >
                  <FaSignInAlt />
                  <span>Connexion</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
