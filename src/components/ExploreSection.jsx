import React from 'react';
import {
  FaSearch,
  FaUserCircle,
  FaUniversity,
  FaFolderOpen,
  FaMedal,
  FaCertificate,
  FaEye
} from 'react-icons/fa';
import '../style/ExploreSection.css';

const ExploreSection = ({ 
  searchQuery, 
  setSearchQuery, 
  filteredPortfolios, 
  handleViewPublicPortfolio 
}) => {
  return (
    <div className="explore-section">
      <div className="explore-header">
        <div className="explore-title-block">
          <FaFolderOpen className="explore-title-icon" />
          <div>
            <h2>Ашық портфолиолар</h2>
            <p className="explore-subtitle">
              Басқа студенттердің жетістіктерін көріп, шабыт алыңыз
            </p>
          </div>
        </div>

        <div className="search-box">
          <FaSearch className="search-icon" />
          <input 
            type="text"
            placeholder="Іздеу: аты, мамандық, университет..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="portfolios-grid">
        {filteredPortfolios.map((user) => (
          <div key={user.id} className="portfolio-preview-card">
            <div className="portfolio-preview-header">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="preview-avatar" />
              ) : (
                <div className="preview-avatar-placeholder">
                  <FaUserCircle className="preview-avatar-icon" />
                  <span className="preview-avatar-letter">
                    {(user.name || user.username).charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="preview-main-info">
                <h3>{user.name || user.username}</h3>
                <p className="preview-title">
                  {user.title || 'Студент'}
                </p>
                <p className="preview-university">
                  <FaUniversity className="preview-university-icon" />
                  {user.university || 'Университет'}
                </p>
              </div>
            </div>

            <div className="portfolio-preview-stats">
              <div className="preview-stat">
                <div className="preview-stat-icon-wrapper">
                  <FaFolderOpen className="preview-stat-icon" />
                </div>
                <span className="preview-stat-number">{user.projects?.length || 0}</span>
                <span className="preview-stat-label">Жоба</span>
              </div>
              <div className="preview-stat">
                <div className="preview-stat-icon-wrapper">
                  <FaMedal className="preview-stat-icon" />
                </div>
                <span className="preview-stat-number">{user.achievements?.length || 0}</span>
                <span className="preview-stat-label">Жетістік</span>
              </div>
              <div className="preview-stat">
                <div className="preview-stat-icon-wrapper">
                  <FaCertificate className="preview-stat-icon" />
                </div>
                <span className="preview-stat-number">{user.certificates?.length || 0}</span>
                <span className="preview-stat-label">Сертификат</span>
              </div>
            </div>

            <button 
              className="view-portfolio-btn"
              onClick={() => handleViewPublicPortfolio(user)}
            >
              <FaEye />
              <span>Портфолионы қарау</span>
            </button>
          </div>
        ))}
      </div>

      {filteredPortfolios.length === 0 && (
        <div className="no-results">
          <p>Ашық портфолио табылмады</p>
        </div>
      )}
    </div>
  );
};

export default ExploreSection;
