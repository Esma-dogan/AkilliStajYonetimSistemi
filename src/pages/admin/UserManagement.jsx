import { useState, useEffect, useMemo } from 'react'
import { FiUserPlus, FiSearch, FiEdit, FiTrash2, FiEye, FiCheck, FiX } from 'react-icons/fi'
import UserDetailModal from '../../components/UserDetailModal'
import LoadingButton from '../../components/LoadingButton'
import PageSkeleton from '../../components/PageSkeleton'
import AdvancedFilter from '../../components/AdvancedFilter'
import api from '../../utils/api'
import './UserManagement.css'

function UserManagement() {
  const [users, setUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedUser, setSelectedUser] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [approvingId, setApprovingId] = useState(null)
  const [advancedFilters, setAdvancedFilters] = useState({})
  const [sortBy, setSortBy] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const data = await api.getUsers()
      // Transform backend data to frontend format
      const transformedUsers = data.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: getRoleLabel(user.role),
        roleValue: user.role,
        roleColor: getRoleColor(user.role),
        department: user.department || user.title || null,
        studentId: user.studentId || null,
        companyName: user.companyName || null,
        phone: user.phone || null,
        isActive: user.isActive,
        isApproved: user.isApproved,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }))
      setUsers(transformedUsers)
    } catch (error) {
      console.error('Error loading users:', error)
      alert('Kullanıcılar yüklenirken bir hata oluştu.')
    } finally {
      setLoading(false)
    }
  }

  const getRoleLabel = (role) => {
    const roleMap = {
      'student': 'Öğrenci',
      'advisor': 'Danışman',
      'company': 'Firma',
      'admin': 'Admin'
    }
    return roleMap[role] || role
  }

  const getRoleColor = (role) => {
    const colorMap = {
      'student': 'blue',
      'advisor': 'purple',
      'company': 'green',
      'admin': 'red'
    }
    return colorMap[role] || 'gray'
  }

  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.studentId && user.studentId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.companyName && user.companyName.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Role filter
    if (filter !== 'all') {
      const roleMap = {
        'Öğrenci': 'student',
        'Danışman': 'advisor',
        'Firma': 'company',
        'Admin': 'admin'
      }
      filtered = filtered.filter(user => user.roleValue === roleMap[filter] || user.role === filter)
    }

    // Advanced filters
    if (advancedFilters.role) {
      const roleMap = {
        'Öğrenci': 'student',
        'Danışman': 'advisor',
        'Firma': 'company',
        'Admin': 'admin'
      }
      filtered = filtered.filter(user => user.roleValue === roleMap[advancedFilters.role] || user.role === advancedFilters.role)
    }
    if (advancedFilters.department) {
      filtered = filtered.filter(user => 
        user.department && user.department.toLowerCase().includes(advancedFilters.department.toLowerCase())
      )
    }

    // Sorting
    if (sortBy) {
      filtered = [...filtered].sort((a, b) => {
        let aVal = a[sortBy] || ''
        let bVal = b[sortBy] || ''
        
        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase()
          bVal = bVal.toLowerCase()
        }
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1
        } else {
          return aVal < bVal ? 1 : -1
        }
      })
    }

    return filtered
  }, [users, searchTerm, filter, advancedFilters, sortBy, sortOrder])

  const handleDelete = async (id) => {
    if (!window.confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) {
      return
    }
    
    try {
      setDeletingId(id)
      await api.deleteUser(id)
      alert('Kullanıcı başarıyla silindi!')
      await loadUsers() // Reload users list
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Kullanıcı silinirken bir hata oluştu.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleApprove = async (id) => {
    try {
      setApprovingId(id)
      await api.approveUser(id)
      alert('Kullanıcı başarıyla onaylandı!')
      await loadUsers() // Reload users list
    } catch (error) {
      console.error('Error approving user:', error)
      alert('Kullanıcı onaylanırken bir hata oluştu.')
    } finally {
      setApprovingId(null)
    }
  }

  const handleViewDetails = async (user) => {
    try {
      setLoadingDetails(true)
      const userDetails = await api.getUserById(user.id)
      setSelectedUser({
        ...userDetails,
        status: userDetails.isActive ? 'active' : 'inactive'
      })
      setIsModalOpen(true)
    } catch (error) {
      console.error('Error loading user details:', error)
      alert('Kullanıcı detayları yüklenirken bir hata oluştu.')
    } finally {
      setLoadingDetails(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('tr-TR')
  }

  if (loading) {
    return <PageSkeleton type="list" />
  }

  return (
    <div className="user-management">
      <div className="page-header">
        <div>
          <h1>Kullanıcı Yönetimi</h1>
          <p>{users.length} kullanıcı</p>
        </div>
        <LoadingButton
          variant="primary"
          className="new-user-button"
        >
          <FiUserPlus className="button-icon" />
          Yeni Kullanıcı
        </LoadingButton>
      </div>

      <div className="search-filter-section">
        <div className="search-bar">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Kullanıcı ara (isim veya email).."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          className={`filter-button ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Tümü ({users.length})
        </button>
        <button 
          className={`filter-button ${filter === 'Öğrenci' ? 'active' : ''}`}
          onClick={() => setFilter('Öğrenci')}
        >
          Öğrenci ({users.filter(u => u.roleValue === 'student').length})
        </button>
        <button 
          className={`filter-button ${filter === 'Danışman' ? 'active' : ''}`}
          onClick={() => setFilter('Danışman')}
        >
          Danışman ({users.filter(u => u.roleValue === 'advisor').length})
        </button>
        <button 
          className={`filter-button ${filter === 'Firma' ? 'active' : ''}`}
          onClick={() => setFilter('Firma')}
        >
          Firma ({users.filter(u => u.roleValue === 'company').length})
        </button>
      </div>

      <AdvancedFilter
        filters={{ role: true, department: true }}
        onFilterChange={setAdvancedFilters}
        sortOptions={[
          { label: 'İsim', value: 'name' },
          { label: 'E-posta', value: 'email' },
          { label: 'Rol', value: 'role' },
          { label: 'Bölüm', value: 'department' }
        ]}
        onSortChange={(field, order) => {
          setSortBy(field)
          setSortOrder(order)
        }}
      />

      <div className="users-section">
        <div className="section-header">
          <h2>Kullanıcılar</h2>
          <p>{filteredAndSortedUsers.length} kullanıcı bulundu</p>
        </div>
        <div className="users-list">
          {filteredAndSortedUsers.map((user) => (
            <div key={user.id} className={`user-card ${!user.isApproved ? 'pending-approval' : ''}`}>
              <div className="user-info">
                <h3>{user.name}</h3>
                <div className="user-details">
                  <span className={`role-badge ${user.roleColor}`}>{user.role}</span>
                  <span className="email">{user.email}</span>
                  {user.department && (
                    <span className="department">{user.department}</span>
                  )}
                  {user.studentId && (
                    <span className="student-id">Öğrenci No: {user.studentId}</span>
                  )}
                  {user.companyName && (
                    <span className="company-name">Firma: {user.companyName}</span>
                  )}
                  <span className="created-date">Kayıt: {formatDate(user.createdAt)}</span>
                </div>
              </div>
              <div className="user-actions">
                {!user.isApproved && (
                  <LoadingButton
                    variant="success"
                    size="small"
                    loading={approvingId === user.id}
                    onClick={() => handleApprove(user.id)}
                    title="Onayla"
                    className="approve-button"
                  >
                    <FiCheck className="button-icon" />
                    <span>Onayla</span>
                  </LoadingButton>
                )}
                <LoadingButton
                  variant="secondary"
                  size="small"
                  loading={loadingDetails}
                  onClick={() => handleViewDetails(user)}
                  title="Detayları Gör"
                  className="view-details-button-icon"
                >
                  <FiEye className="button-icon" />
                </LoadingButton>
                <button className="edit-button" title="Düzenle">
                  <FiEdit className="button-icon" />
                  <span>Düzenle</span>
                </button>
                <LoadingButton
                  variant="danger"
                  size="small"
                  loading={deletingId === user.id}
                  onClick={() => handleDelete(user.id)}
                  title="Sil"
                  className="delete-button-icon"
                >
                  <FiTrash2 />
                </LoadingButton>
              </div>
              {!user.isApproved && (
                <div className="approval-badge">
                  <span className="pending-approval">Onay Bekliyor</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <UserDetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedUser(null)
        }}
        user={selectedUser}
      />
    </div>
  )
}

export default UserManagement

