import React from 'react';
import {
  FaMedal,
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaTrophy
} from 'react-icons/fa';
import '../style/AchievementsSection.css';

const AchievementsSection = ({ 
  viewMode, 
  displayData, 
  isReadOnly, 
  handleOpenModal, 
  handleDelete 
}) => {
  return (
    <div className="achievements-section">
      {viewMode === 'public' && (
        <div className="viewing-banner achievements-banner">
          <FaMedal className="banner-icon" />
          <span>
            Сіз <strong>{displayData.name}</strong> жетістіктерін қарап жатырсыз
          </span>
        </div>
      )}

      <div className="section-header">
        <h2>
          <FaTrophy className="section-header-icon" />
          {isReadOnly ? `${displayData.name} жетістіктері` : 'Жетістіктерім'}
        </h2>
        {!isReadOnly && (
          <button 
            className="add-btn" 
            onClick={() => handleOpenModal('achievement')}
          >
            <FaPlus />
            <span>Жетістік қосу</span>
          </button>
        )}
      </div>

      <div className="achievements-list">
        {displayData.achievements?.map((achievement) => (
          <div key={achievement.id} className="achievement-card">
            <div className="achievement-icon">
              <FaMedal />
            </div>

            <div className="achievement-content">
              <h3>{achievement.title}</h3>
              <p>{achievement.description}</p>
              <span className="achievement-date">{achievement.date}</span>
            </div>

            {!isReadOnly && (
              <div className="card-actions">
                <button 
                  className="edit-btn" 
                  onClick={() => handleOpenModal('achievement', achievement)}
                >
                  <FaEdit />
                  <span>Өңдеу</span>
                </button>
                <button 
                  className="delete-btn" 
                  onClick={() => handleDelete('achievement', achievement.id)}
                >
                  <FaTrashAlt />
                  <span>Жою</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {(!displayData.achievements || displayData.achievements.length === 0) && (
        <div className="empty-state">
          <p>
            {isReadOnly 
              ? 'Жетістіктер жоқ.' 
              : 'Әзірге жетістік жоқ. Бірінші жетістігіңізді қосыңыз!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AchievementsSection;
