import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import Swal from 'sweetalert2'
import { FaBook, FaCalendarAlt } from 'react-icons/fa'

const Profile = () => {
  const { user } = useAuth()
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLoans()
  }, [])

  const fetchLoans = async () => {
    try {
      const res = await api.get('/loans')
      setLoans(res.data.data || [])
    } catch (error) {
      console.error('Error fetching loans:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReturn = async (loanId) => {
    try {
      await api.put(`/loans/${loanId}/return`)
      Swal.fire({
        icon: 'success',
        title: 'Succès!',
        text: 'Livre retourné avec succès'
      })
      fetchLoans()
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.error || 'Impossible de retourner le livre'
      })
    }
  }

  return (
    <div className="container mx-auto px-4 py-4 max-w-4xl">
      <h1 className="text-xl font-bold mb-4">Mon Profil</h1>

      {/* User Info */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <h2 className="text-base font-semibold mb-3">Informations personnelles</h2>
        <div className="space-y-1 text-sm">
          <p><span className="font-semibold">Email:</span> {user?.email}</p>
          {user?.profile && (
            <>
              <p>
                <span className="font-semibold">Nom:</span>{' '}
                {user.profile.firstName} {user.profile.lastName}
              </p>
              {user.profile.phone && (
                <p><span className="font-semibold">Téléphone:</span> {user.profile.phone}</p>
              )}
              {user.profile.address && (
                <p><span className="font-semibold">Adresse:</span> {user.profile.address}</p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Loans History */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-base font-semibold mb-3">Historique des emprunts</h2>
        {loading ? (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : loans.length === 0 ? (
          <p className="text-gray-500 text-center py-4 text-sm">Aucun emprunt pour le moment</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Livre
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date d'emprunt
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date de retour
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loans.map((loan) => (
                  <tr key={loan._id}>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div className="flex items-center">
                        <FaBook className="mr-1.5 text-blue-600 text-xs" />
                        <div>
                          <div className="text-xs font-medium text-gray-900">
                            {loan.bookId?.title || 'Livre supprimé'}
                          </div>
                          <div className="text-xs text-gray-500">
                            {loan.bookId?.author || ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div className="flex items-center text-xs text-gray-900">
                        <FaCalendarAlt className="mr-1.5 text-xs" />
                        {new Date(loan.loanDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                      {loan.returnDate
                        ? new Date(loan.returnDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span
                        className={`px-1.5 py-0.5 inline-flex text-xs leading-4 font-semibold rounded-full ${
                          loan.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : loan.status === 'returned'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {loan.status === 'active'
                          ? 'Actif'
                          : loan.status === 'returned'
                          ? 'Retourné'
                          : 'En retard'}
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs font-medium">
                      {loan.status === 'active' && (
                        <button
                          onClick={() => handleReturn(loan._id)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Retourner
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile
