import { FiShield, FiCheck } from 'react-icons/fi'
import './RoleManagement.css'

function RoleManagement() {
  const roles = [
    {
      id: 1,
      name: 'Öğrenci',
      nameEn: 'student',
      permissions: [
        'view profile',
        'create application',
        'upload documents'
      ]
    },
    {
      id: 2,
      name: 'Danışman',
      nameEn: 'advisor',
      permissions: [
        'view applications',
        'approve application',
        'review reports'
      ]
    },
    {
      id: 3,
      name: 'Firma',
      nameEn: 'company',
      permissions: [
        'view applications',
        'approve with signature',
        'view cv'
      ]
    },
    {
      id: 4,
      name: 'Yönetici',
      nameEn: 'admin',
      permissions: [
        'manage users',
        'manage roles',
        'view statistics',
        'system settings'
      ]
    }
  ]

  return (
    <div className="role-management">
      <div className="page-header">
        <h1>Rol Yönetimi</h1>
        <p>Kullanıcı rolleri ve yetkileri</p>
      </div>

      <div className="roles-grid">
        {roles.map((role) => (
          <div key={role.id} className="role-card">
            <div className="role-header">
              <FiShield className="role-icon" />
              <div>
                <h2>{role.name}</h2>
                <p className="role-name-en">{role.nameEn}</p>
              </div>
            </div>
            <div className="permissions-section">
              <h3>Yetkiler:</h3>
              <ul className="permissions-list">
                {role.permissions.map((permission, index) => (
                  <li key={index}>
                    <FiCheck className="check-icon" />
                    {permission}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RoleManagement


