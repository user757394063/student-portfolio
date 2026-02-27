import React from 'react';
import {
  FaTimes,
  FaProjectDiagram,
  FaMedal,
  FaCertificate,
  FaCode,
  FaLink,
  FaCalendarAlt,
  FaBuilding,
  FaIdBadge,
  FaInfoCircle,
  FaImage
} from 'react-icons/fa';
import '../style/Modal.css';

const Modal = ({ 
  showModal, 
  modalType, 
  editingItem, 
  formData, 
  setFormData, 
  handleCloseModal, 
  handleSaveProject, 
  handleSaveAchievement, 
  handleSaveCertificate, 
  handleImageUpload 
}) => {
  if (!showModal) return null;

  const getTitleIcon = () => {
    if (modalType === 'project') return <FaProjectDiagram className="modal-title-icon" />;
    if (modalType === 'achievement') return <FaMedal className="modal-title-icon" />;
    if (modalType === 'certificate') return <FaCertificate className="modal-title-icon" />;
    return null;
  };

  return (
    <div className="modal-overlay" onClick={handleCloseModal}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrapper">
            {getTitleIcon()}
            <h2>
              {modalType === 'project' && (editingItem ? 'Жобаны өңдеу' : 'Жаңа жоба')}
              {modalType === 'achievement' && (editingItem ? 'Жетістікті өңдеу' : 'Жаңа жетістік')}
              {modalType === 'certificate' && (editingItem ? 'Сертификатты өңдеу' : 'Жаңа сертификат')}
            </h2>
          </div>
          <button className="close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>
        
        <div className="modal-body">
          {modalType === 'project' && (
            <div className="modal-form">
              <div className="form-group">
                <label>
                  <FaProjectDiagram className="label-icon" />
                  Жоба атауы <span className="required">*</span>
                </label>
                <input 
                  type="text" 
                  value={formData.title || ''} 
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Жоба атауы"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaInfoCircle className="label-icon" />
                  Сипаттама
                </label>
                <textarea 
                  value={formData.description || ''} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                  placeholder="Жоба сипаттамасы"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaCode className="label-icon" />
                  Технологиялар (үтір арқылы бөліңіз)
                </label>
                <input 
                  type="text" 
                  value={
                    formData.technologies 
                      ? (Array.isArray(formData.technologies) 
                        ? formData.technologies.join(', ') 
                        : formData.technologies) 
                      : ''
                  } 
                  onChange={(e) => setFormData({...formData, technologies: e.target.value})}
                  placeholder="React, Node.js, MongoDB"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaLink className="label-icon" />
                  Сілтеме
                </label>
                <input 
                  type="url" 
                  value={formData.link || ''} 
                  onChange={(e) => setFormData({...formData, link: e.target.value})}
                  placeholder="https://github.com/username/project"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaImage className="label-icon" />
                  Жоба суреті
                </label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleImageUpload(e, 'image')}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                  Болдырмау
                </button>
                <button type="button" className="save-btn" onClick={handleSaveProject}>
                  Сақтау
                </button>
              </div>
            </div>
          )}

          {modalType === 'achievement' && (
            <div className="modal-form">
              <div className="form-group">
                <label>
                  <FaMedal className="label-icon" />
                  Жетістік атауы <span className="required">*</span>
                </label>
                <input 
                  type="text" 
                  value={formData.title || ''} 
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Мысалы: ACM ICPC бәсекесі"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaInfoCircle className="label-icon" />
                  Сипаттама
                </label>
                <textarea 
                  value={formData.description || ''} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                  placeholder="Жетістік сипаттамасы"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaCalendarAlt className="label-icon" />
                  Күні
                </label>
                <input 
                  type="date" 
                  value={formData.date || ''} 
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                  Болдырмау
                </button>
                <button type="button" className="save-btn" onClick={handleSaveAchievement}>
                  Сақтау
                </button>
              </div>
            </div>
          )}

          {modalType === 'certificate' && (
            <div className="modal-form">
              <div className="form-group">
                <label>
                  <FaCertificate className="label-icon" />
                  Сертификат атауы <span className="required">*</span>
                </label>
                <input 
                  type="text" 
                  value={formData.title || ''} 
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Мысалы: React Developer Certificate"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaBuilding className="label-icon" />
                  Берген мекеме <span className="required">*</span>
                </label>
                <input 
                  type="text" 
                  value={formData.issuer || ''} 
                  onChange={(e) => setFormData({...formData, issuer: e.target.value})}
                  placeholder="Мысалы: Meta, Google"
                />
              </div>
              <div className="form-group">
                <label>
                  <FaCalendarAlt className="label-icon" />
                  Берілген күні
                </label>
                <input 
                  type="date" 
                  value={formData.date || ''} 
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>
                  <FaIdBadge className="label-icon" />
                  Сертификат ID
                </label>
                <input 
                  type="text" 
                  value={formData.credentialId || ''} 
                  onChange={(e) => setFormData({...formData, credentialId: e.target.value})}
                  placeholder="Сертификат идентификаторы"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                  Болдырмау
                </button>
                <button type="button" className="save-btn" onClick={handleSaveCertificate}>
                  Сақтау
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
