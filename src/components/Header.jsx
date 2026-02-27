import React, { useState } from 'react';
import '../style/Header.css';

import { 
  FaUser, 
  FaSignOutAlt, 
  FaArrowLeft, 
  FaBorderAll,
  FaProjectDiagram,
  FaMedal,
  FaCertificate,
  FaUserCircle,
  FaEnvelope,
  FaBars
} from 'react-icons/fa';

const Header = ({ 
  viewMode, 
  setViewMode, 
  loadPublicPortfolios, 
  handleBackToOwn, 
  currentUser, 
  handleLogout, 
  activeTab, 
  setActiveTab,
  displayData 
}) => {
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const toggleAccountModal = () => {
    setIsAccountOpen(prev => !prev);
  };

  const closeAccountModal = () => {
    setIsAccountOpen(false);
  };

  const toggleMobileNav = () => {
    setIsMobileNavOpen(prev => !prev);
  };

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-top">
          
          <div className="logo-block">
            <div className="logo-container">
              <h1 className="logo">E-Portfolio</h1>
            </div>

            <button 
              className="menu-btn"
              onClick={toggleMobileNav}
              aria-label="Мәзір"
            >
              <FaBars />
            </button>
          </div>

          <div className="view-mode-block">
            {viewMode === 'own' && (
              <button 
                className="view-mode-btn"
                onClick={() => {
                  setViewMode('explore');
                  loadPublicPortfolios();
                }}
              >
                <FaBorderAll /> Басқа портфолиолар
              </button>
            )}
            
            {viewMode === 'explore' && (
              <button 
                className="view-mode-btn"
                onClick={() => setViewMode('own')}
              >
                <FaUser /> Менің портфолиом
              </button>
            )}

            {viewMode === 'public' && (
              <button 
                className="view-mode-btn"
                onClick={handleBackToOwn}
              >
                <FaArrowLeft /> Артқа
              </button>
            )}
          </div>

          {(viewMode === 'own' || viewMode === 'public') && (
            <nav className={`nav ${isMobileNavOpen ? 'nav-open' : ''}`}>
              <div className="nav-inner">
                <button 
                  className={`nav-item ${activeTab === 'about' ? 'active' : ''}`}
                  onClick={() => setActiveTab('about')}
                >
                  <span className="nav-main">
                    <span className="nav-item-icon"><FaUser /></span>
                    <span className="nav-item-label">Жеке ақпарат</span>
                  </span>
                </button>

                <button 
                  className={`nav-item ${activeTab === 'projects' ? 'active' : ''}`}
                  onClick={() => setActiveTab('projects')}
                >
                  <span className="nav-main">
                    <span className="nav-item-icon"><FaProjectDiagram /></span>
                    <span className="nav-item-label">Жобалар</span>
                  </span>
                  <span className="nav-count">{displayData?.projects?.length || 0}</span>
                </button>

                <button 
                  className={`nav-item ${activeTab === 'achievements' ? 'active' : ''}`}
                  onClick={() => setActiveTab('achievements')}
                >
                  <span className="nav-main">
                    <span className="nav-item-icon"><FaMedal /></span>
                    <span className="nav-item-label">Жетістіктер</span>
                  </span>
                  <span className="nav-count">{displayData?.achievements?.length || 0}</span>
                </button>

                <button 
                  className={`nav-item ${activeTab === 'certificates' ? 'active' : ''}`}
                  onClick={() => setActiveTab('certificates')}
                >
                  <span className="nav-main">
                    <span className="nav-item-icon"><FaCertificate /></span>
                    <span className="nav-item-label">Сертификаттар</span>
                  </span>
                  <span className="nav-count">{displayData?.certificates?.length || 0}</span>
                </button>

                <div className="nav-account-block">
                  <div className="nav-account-info">
                    <FaUserCircle className="nav-account-avatar" />
                    <div className="nav-account-texts">
                      <span className="nav-account-email">
                        {currentUser?.email || 'email жоқ'}
                      </span>
                    </div>
                  </div>
                  <button 
                    className="nav-account-logout"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt />
                    <span>Шығу</span>
                  </button>
                </div>
              </div>
            </nav>
          )}
        </div>

        <div className="header-bottom">
          <button 
            className="account-btn" 
            onClick={toggleAccountModal}
            aria-label="Пайдаланушы ақпараты"
          >
            <FaUserCircle className="account-icon" />
          </button>

          {isAccountOpen && (
            <div className="account-popover">
              <div className="account-modal-header">
                <FaUserCircle className="account-modal-avatar" />
                <div className="account-modal-texts">
                  <span className="account-email">
                    <FaEnvelope /> {currentUser?.email || 'email жоқ'}
                  </span>
                </div>
              </div>

              <div className="account-modal-actions">
                <button 
                  className="account-logout-btn"
                  onClick={handleLogout}
                >
                  <FaSignOutAlt />
                  <span>Шығу</span>
                </button>
                <button 
                  className="account-close-btn"
                  onClick={closeAccountModal}
                >
                  Жабу
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
