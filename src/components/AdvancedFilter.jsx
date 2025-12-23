import { useState } from 'react'
import { FiFilter, FiX, FiCalendar, FiArrowUp, FiArrowDown } from 'react-icons/fi'
import './AdvancedFilter.css'

function AdvancedFilter({ 
  filters = {}, 
  onFilterChange, 
  sortOptions = [],
  onSortChange,
  dateRangeFilter = false 
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [localFilters, setLocalFilters] = useState(filters)
  const [sortBy, setSortBy] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleClearFilters = () => {
    const clearedFilters = {}
    setLocalFilters(clearedFilters)
    onFilterChange(clearedFilters)
    setSortBy('')
    setSortOrder('asc')
    if (onSortChange) {
      onSortChange('', 'asc')
    }
  }

  const handleSortChange = (field) => {
    const newOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc'
    setSortBy(field)
    setSortOrder(newOrder)
    if (onSortChange) {
      onSortChange(field, newOrder)
    }
  }

  const activeFiltersCount = Object.values(localFilters).filter(v => v !== '' && v !== null && v !== undefined).length

  return (
    <div className="advanced-filter">
      <div className="filter-header">
        <button 
          className={`filter-toggle ${isOpen ? 'active' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <FiFilter className="filter-icon" />
          Gelişmiş Filtreleme
          {activeFiltersCount > 0 && (
            <span className="filter-badge">{activeFiltersCount}</span>
          )}
        </button>
        {activeFiltersCount > 0 && (
          <button className="clear-filters" onClick={handleClearFilters}>
            <FiX />
            Filtreleri Temizle
          </button>
        )}
      </div>

      {isOpen && (
        <div className="filter-panel">
          {dateRangeFilter && (
            <div className="filter-group">
              <label>
                <FiCalendar className="label-icon" />
                Tarih Aralığı
              </label>
              <div className="date-range-inputs">
                <input
                  type="date"
                  value={localFilters.startDate || ''}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  placeholder="Başlangıç Tarihi"
                />
                <span className="date-separator">-</span>
                <input
                  type="date"
                  value={localFilters.endDate || ''}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  placeholder="Bitiş Tarihi"
                />
              </div>
            </div>
          )}

          <div className="filter-group">
            <label>Sıralama</label>
            <div className="sort-options">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  className={`sort-button ${sortBy === option.value ? 'active' : ''}`}
                  onClick={() => handleSortChange(option.value)}
                >
                  {option.label}
                  {sortBy === option.value && (
                    sortOrder === 'asc' ? <FiArrowUp /> : <FiArrowDown />
                  )}
                </button>
              ))}
            </div>
          </div>

          {filters.status && (
            <div className="filter-group">
              <label>Durum</label>
              <select
                value={localFilters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="">Tümü</option>
                <option value="pending">Beklemede</option>
                <option value="approved">Onaylandı</option>
                <option value="rejected">Reddedildi</option>
              </select>
            </div>
          )}

          {filters.department && (
            <div className="filter-group">
              <label>Bölüm</label>
              <select
                value={localFilters.department || ''}
                onChange={(e) => handleFilterChange('department', e.target.value)}
              >
                <option value="">Tümü</option>
                <option value="Bilgisayar Mühendisliği">Bilgisayar Mühendisliği</option>
                <option value="Yazılım Mühendisliği">Yazılım Mühendisliği</option>
                <option value="Elektrik-Elektronik Mühendisliği">Elektrik-Elektronik Mühendisliği</option>
              </select>
            </div>
          )}

          {filters.role && (
            <div className="filter-group">
              <label>Rol</label>
              <select
                value={localFilters.role || ''}
                onChange={(e) => handleFilterChange('role', e.target.value)}
              >
                <option value="">Tümü</option>
                <option value="Öğrenci">Öğrenci</option>
                <option value="Danışman">Danışman</option>
                <option value="Firma">Firma</option>
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdvancedFilter


