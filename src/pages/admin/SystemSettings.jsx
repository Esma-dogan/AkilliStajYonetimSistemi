import { useState } from 'react'
import { FiCalendar, FiBell, FiSave } from 'react-icons/fi'
import './SystemSettings.css'

function SystemSettings() {
  const [settings, setSettings] = useState({
    summerStart: '2024-06-15',
    summerEnd: '2024-08-31',
    summerActive: true,
    fallStart: '2024-09-15',
    fallEnd: '2024-12-31',
    fallActive: true,
    emailNotifications: true,
    approvalNotifications: true,
    reportNotifications: true,
    deadlineReminders: true
  })

  const handleToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const handleDateChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSave = () => {
    // Settings save işlemi
    alert('Ayarlar başarıyla kaydedildi!')
  }

  return (
    <div className="system-settings">
      <div className="page-header">
        <h1>Sistem Ayarları</h1>
        <p>Genel sistem ayarlarını yönetin</p>
      </div>

      <div className="settings-card">
        <div className="card-header">
          <FiCalendar className="card-icon" />
          <div>
            <h2>Staj Dönemleri</h2>
            <p>Staj dönemlerini yapılandırın</p>
          </div>
        </div>

        <div className="period-item">
          <div className="period-info">
            <h3>Yaz Dönemi 2024</h3>
            <div className="date-inputs">
              <div className="date-input">
                <label>Başlangıç Tarihi</label>
                <div className="date-wrapper">
                  <input
                    type="date"
                    value={settings.summerStart}
                    onChange={(e) => handleDateChange('summerStart', e.target.value)}
                  />
                </div>
              </div>
              <div className="date-input">
                <label>Bitiş Tarihi</label>
                <div className="date-wrapper">
                  <input
                    type="date"
                    value={settings.summerEnd}
                    onChange={(e) => handleDateChange('summerEnd', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.summerActive}
              onChange={() => handleToggle('summerActive')}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="period-item">
          <div className="period-info">
            <h3>Güz Dönemi 2024</h3>
            <div className="date-inputs">
              <div className="date-input">
                <label>Başlangıç Tarihi</label>
                <div className="date-wrapper">
                  <input
                    type="date"
                    value={settings.fallStart}
                    onChange={(e) => handleDateChange('fallStart', e.target.value)}
                  />
                </div>
              </div>
              <div className="date-input">
                <label>Bitiş Tarihi</label>
                <div className="date-wrapper">
                  <input
                    type="date"
                    value={settings.fallEnd}
                    onChange={(e) => handleDateChange('fallEnd', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.fallActive}
              onChange={() => handleToggle('fallActive')}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-header">
          <FiBell className="card-icon" />
          <div>
            <h2>Bildirim Ayarları</h2>
            <p>E-posta bildirimlerini yapılandırın</p>
          </div>
        </div>

        <div className="notification-item">
          <div className="notification-info">
            <h3>E-posta Bildirimleri</h3>
            <p>Tüm e-posta bildirimlerini etkinleştir</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={() => handleToggle('emailNotifications')}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="notification-item">
          <div className="notification-info">
            <h3>Başvuru Onay Bildirimleri</h3>
            <p>Başvuru onaylarında bildirim gönder</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.approvalNotifications}
              onChange={() => handleToggle('approvalNotifications')}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="notification-item">
          <div className="notification-info">
            <h3>Rapor Bildirimleri</h3>
            <p>Rapor yüklemelerinde bildirim gönder</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.reportNotifications}
              onChange={() => handleToggle('reportNotifications')}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="notification-item">
          <div className="notification-info">
            <h3>Tarihe Yaklaşım Hatırlatıcıları</h3>
            <p>Son tarihe yaklaşıldığında hatırlatıcı gönder</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={settings.deadlineReminders}
              onChange={() => handleToggle('deadlineReminders')}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>

      <div className="save-button-container">
        <button className="save-button" onClick={handleSave}>
          <FiSave className="button-icon" />
          Ayarları Kaydet
        </button>
      </div>
    </div>
  )
}

export default SystemSettings


