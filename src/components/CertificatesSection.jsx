import React from 'react';
import {
  FaCertificate,
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaUniversity,
  FaCalendarAlt,
  FaIdBadge
} from 'react-icons/fa';
import '../style/CertificatesSection.css';

const CertificatesSection = ({ 
  viewMode, 
  displayData, 
  isReadOnly, 
  handleOpenModal, 
  handleDelete 
}) => {
  return (
    <div className="certificates-section">
      {viewMode === 'public' && (
        <div className="viewing-banner certificates-banner">
          <FaCertificate className="banner-icon" />
          <span>
            Сіз <strong>{displayData.name}</strong> сертификаттарын қарап жатырсыз
          </span>
        </div>
      )}

      <div className="section-header">
        <h2>
          <FaCertificate className="section-header-icon" />
          {isReadOnly ? `${displayData.name} сертификаттары` : 'Сертификаттарым'}
        </h2>
        {!isReadOnly && (
          <button 
            className="add-btn" 
            onClick={() => handleOpenModal('certificate')}
          >
            <FaPlus />
            <span>Сертификат қосу</span>
          </button>
        )}
      </div>

      <div className="certificates-grid">
        {displayData.certificates?.map((certificate) => (
          <div key={certificate.id} className="certificate-card">
            <div className="certificate-header">
              <div className="certificate-icon">
                <FaCertificate />
              </div>
              <h3>{certificate.title}</h3>
            </div>

            <div className="certificate-details">
              <p>
                <span className="detail-label">
                  <FaUniversity className="detail-icon-inline" />
                  Берген мекеме:
                </span>
                <span>{certificate.issuer}</span>
              </p>
              <p>
                <span className="detail-label">
                  <FaCalendarAlt className="detail-icon-inline" />
                  Берілген күні:
                </span>
                <span>{certificate.date}</span>
              </p>
              {certificate.credentialId && (
                <p>
                  <span className="detail-label">
                    <FaIdBadge className="detail-icon-inline" />
                    ID:
                  </span>
                  <span>{certificate.credentialId}</span>
                </p>
              )}
            </div>

            {!isReadOnly && (
              <div className="card-actions">
                <button 
                  className="edit-btn" 
                  onClick={() => handleOpenModal('certificate', certificate)}
                >
                  <FaEdit />
                  <span>Өңдеу</span>
                </button>
                <button 
                  className="delete-btn" 
                  onClick={() => handleDelete('certificate', certificate.id)}
                >
                  <FaTrashAlt />
                  <span>Жою</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {(!displayData.certificates || displayData.certificates.length === 0) && (
        <div className="empty-state">
          <p>
            {isReadOnly 
              ? 'Сертификаттар жоқ.' 
              : 'Әзірге сертификат жоқ. Бірінші сертификатыңызды қосыңыз!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default CertificatesSection;
