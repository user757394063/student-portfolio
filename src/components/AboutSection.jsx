import React from 'react';
import {
  FaUserCircle,
  FaUpload,
  FaGlobe,
  FaLock,
  FaUniversity,
  FaPhoneAlt,
  FaInfoCircle,
  FaEnvelope,
  FaProjectDiagram,
  FaMedal,
  FaCertificate
} from 'react-icons/fa';
import '../style/AboutSection.css';

const AboutSection = ({ 
  viewMode, 
  displayData, 
  isReadOnly, 
  handleProfileChange, 
  handleAvatarUpload, 
  togglePublicVisibility 
}) => {
  return (
    <div className="about-section">
      {viewMode === 'public' && (
        <div className="viewing-banner">
          <FaGlobe className="banner-icon" />
          <span>
            Сіз <strong>{displayData.name}</strong> портфолиосын қарап жатырсыз
          </span>
        </div>
      )}

      <div className="profile-card">
        <div className="profile-header">
          <div className="avatar-container">
            {displayData.avatar ? (
              <img src={displayData.avatar} alt="Avatar" className="avatar" />
            ) : (
              <div className="avatar-placeholder">
                <FaUserCircle className="avatar-placeholder-icon" />
                <span className="avatar-placeholder-letter">
                  {displayData.name ? displayData.name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
            )}

            {!isReadOnly && (
              <label className="avatar-upload">
                <FaUpload className="avatar-upload-icon" />
                <span>Сурет жүктеу</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleAvatarUpload}
                  hidden
                />
              </label>
            )}
          </div>

          <div className="profile-info">
            <h2 className="profile-name">{displayData.name || 'Аты-жөні енгізілмеген'}</h2>
            <p className="profile-title">
              <FaInfoCircle className="inline-icon" />
              {displayData.title || 'Мамандығы'}
            </p>
            <p className="profile-university">
              <FaUniversity className="inline-icon" />
              {displayData.university || 'Университет'}
            </p>

            {!isReadOnly && (
              <div className="public-toggle">
                <div className="toggle-icons">
                  {displayData.isPublic ? (
                    <FaGlobe className="public-icon" />
                  ) : (
                    <FaLock className="public-icon" />
                  )}
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={displayData.isPublic || false}
                    onChange={togglePublicVisibility}
                  />
                  <span className="toggle-slider"></span>
                </label>
                <span className="toggle-text">
                  Портфолиомды ашық ету:
                </span>
                <span className={`toggle-label ${displayData.isPublic ? 'open' : 'closed'}`}>
                  {displayData.isPublic ? 'Ашық' : 'Жабық'}
                </span>
              </div>
            )}
          </div>
        </div>

        {!isReadOnly && (
          <div className="profile-editable-fields">
            <div className="form-group">
              <label>Аты-жөні</label>
              <input 
                type="text" 
                value={displayData.name || ''}
                onChange={(e) => handleProfileChange('name', e.target.value)}
                placeholder="Аты-жөні"
              />
            </div>
            <div className="form-group">
              <label>Мамандығы</label>
              <input 
                type="text" 
                value={displayData.title || ''}
                onChange={(e) => handleProfileChange('title', e.target.value)}
                placeholder="Мамандығы"
              />
            </div>
            <div className="form-group">
              <label>Университет</label>
              <input 
                type="text" 
                value={displayData.university || ''}
                onChange={(e) => handleProfileChange('university', e.target.value)}
                placeholder="Университет"
              />
            </div>
            <div className="form-group">
              <label>Телефон</label>
              <input 
                type="text" 
                value={displayData.phone || ''}
                onChange={(e) => handleProfileChange('phone', e.target.value)}
                placeholder="Телефон нөмірі"
              />
            </div>
            <div className="form-group">
              <label>Өзім туралы</label>
              <textarea 
                value={displayData.bio || ''}
                onChange={(e) => handleProfileChange('bio', e.target.value)}
                placeholder="Өзім туралы ақпарат"
                rows="4"
              />
            </div>
          </div>
        )}
        {isReadOnly && (
          <>
            <div className="profile-details">
              {displayData.email && (
                <div className="detail-item">
                  <span className="detail-icon">
                    <FaEnvelope />
                  </span>
                  <span>{displayData.email}</span>
                </div>
              )}
              {displayData.phone && (
                <div className="detail-item">
                  <span className="detail-icon">
                    <FaPhoneAlt />
                  </span>
                  <span>{displayData.phone}</span>
                </div>
              )}
            </div>

            <div className="profile-bio">
              <h3>
                <FaInfoCircle className="section-icon" />
                Өзім туралы
              </h3>
              <p>{displayData.bio || 'Өзім туралы ақпарат жоқ.'}</p>
            </div>
          </>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon-wrapper">
              <FaProjectDiagram className="stat-icon" />
            </div>
            <div className="stat-number">{displayData.projects?.length || 0}</div>
            <div className="stat-label">Жобалар</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper">
              <FaMedal className="stat-icon" />
            </div>
            <div className="stat-number">{displayData.achievements?.length || 0}</div>
            <div className="stat-label">Жетістіктер</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper">
              <FaCertificate className="stat-icon" />
            </div>
            <div className="stat-number">{displayData.certificates?.length || 0}</div>
            <div className="stat-label">Сертификаттар</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutSection;
