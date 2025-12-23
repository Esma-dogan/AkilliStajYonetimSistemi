import { useState, useEffect } from 'react'
import { FiBell, FiCheck, FiTrash2 } from 'react-icons/fi'
import api from '../utils/api'
import './Notifications.css'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    loadNotifications()
    loadUnreadCount()
  }, [])

  const loadNotifications = async () => {
    try {
      setLoading(true)
      const data = await api.getNotifications()
      setNotifications(data)
      setUnreadCount(data.filter(n => !n.isRead).length)
    } catch (error) {
      console.error('Error loading notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUnreadCount = async () => {
    try {
      const count = await api.getUnreadCount()
      setUnreadCount(count)
    } catch (error) {
      console.error('Error loading unread count:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.markAllNotificationsAsRead()
      await loadNotifications()
    } catch (error) {
      console.error('Error marking all as read:', error)
      alert('Bildirimler okundu işaretlenirken bir hata oluştu')
    }
  }

  const markAsRead = async (id) => {
    try {
      await api.markNotificationAsRead(id)
      await loadNotifications()
    } catch (error) {
      console.error('Error marking as read:', error)
    }
  }

  const deleteNotification = async (id) => {
    if (!window.confirm('Bu bildirimi silmek istediğinize emin misiniz?')) {
      return
    }

    try {
      await api.deleteNotification(id)
      setNotifications(notifications.filter(n => n.id !== id))
      await loadUnreadCount()
    } catch (error) {
      console.error('Error deleting notification:', error)
      alert('Bildirim silinirken bir hata oluştu')
    }
  }

  return (
    <div className="notifications-page">
      <div className="page-header">
        <div>
          <h1>daha az</h1>
          <p>{unreadCount} okunmamış bildirim</p>
        </div>
        <button className="mark-all-read-button" onClick={markAllAsRead}>
          <FiCheck className="button-icon" />
          Tümünü Okundu Yap
        </button>
      </div>

      <div className="notifications-banner">
        <h2>Tüm Bildirimler</h2>
        <p>Son Bildirimleriniz</p>
      </div>

      {loading ? (
        <p>Yükleniyor...</p>
      ) : (
        <div className="notifications-list">
          {notifications.length === 0 ? (
            <p>Henüz bildirim yok.</p>
          ) : (
            notifications.map((notification) => (
              <div 
                key={notification.id} 
                className={`notification-card ${notification.isRead ? 'read' : ''}`}
              >
                <FiBell className="notification-icon" />
                <div className="notification-content">
                  <p className="notification-message">
                    {notification.title && <strong>{notification.title}: </strong>}
                    {notification.message}
                  </p>
                  <span className="notification-date">
                    {notification.createdAt ? new Date(notification.createdAt).toLocaleDateString('tr-TR') : ''}
                  </span>
                </div>
                <div className="notification-actions">
                  {!notification.isRead && (
                    <span className="new-badge">Yeni</span>
                  )}
                  {!notification.isRead && (
                    <button 
                      className="action-button read-button"
                      onClick={() => markAsRead(notification.id)}
                      title="Okundu işaretle"
                    >
                      <FiCheck />
                    </button>
                  )}
                  <button 
                    className="action-button delete-button"
                    onClick={() => deleteNotification(notification.id)}
                    title="Sil"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Notifications


