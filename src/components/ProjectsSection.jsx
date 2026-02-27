import React from 'react';
import {
  FaProjectDiagram,
  FaPlus,
  FaGithub,
  FaCodeBranch,
  FaEdit,
  FaTrashAlt,
  FaImage
} from 'react-icons/fa';
import '../style/ProjectsSection.css';

const ProjectsSection = ({ 
  viewMode, 
  displayData, 
  isReadOnly, 
  handleOpenModal, 
  handleDelete 
}) => {
  return (
    <div className="projects-section">
      {viewMode === 'public' && (
        <div className="viewing-banner projects-banner">
          <FaProjectDiagram className="banner-icon" />
          <span>
            Сіз <strong>{displayData.name}</strong> жобаларын қарап жатырсыз
          </span>
        </div>
      )}

      <div className="section-header">
        <h2>
          <FaProjectDiagram className="section-header-icon" />
          {isReadOnly ? `${displayData.name} жобалары` : 'Менің жобаларым'}
        </h2>
        {!isReadOnly && (
          <button className="add-btn" onClick={() => handleOpenModal('project')}>
            <FaPlus />
            <span>Жоба қосу</span>
          </button>
        )}
      </div>

      <div className="projects-grid">
        {displayData.projects?.map((project) => (
          <div key={project.id} className="project-card">
            {project.image ? (
              <div className="project-image">
                <img src={project.image} alt={project.title} />
              </div>
            ) : (
              <div className="project-image placeholder">
                <FaImage className="project-placeholder-icon" />
              </div>
            )}

            <div className="project-content">
              <h3>{project.title}</h3>
              {project.description && (
                <p className="project-description">{project.description}</p>
              )}

              {project.technologies && project.technologies.length > 0 && (
                <div className="tech-tags">
                  {project.technologies.map((tech, idx) => (
                    <span key={idx} className="tech-tag">
                      <FaCodeBranch className="tech-icon" />
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {project.link && (
                <a 
                  href={project.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="project-link"
                >
                  <FaGithub />
                  <span>GitHub сілтемесі</span>
                </a>
              )}

              {!isReadOnly && (
                <div className="card-actions">
                  <button 
                    className="edit-btn" 
                    onClick={() => handleOpenModal('project', project)}
                  >
                    <FaEdit />
                    <span>Өңдеу</span>
                  </button>
                  <button 
                    className="delete-btn" 
                    onClick={() => handleDelete('project', project.id)}
                  >
                    <FaTrashAlt />
                    <span>Жою</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {(!displayData.projects || displayData.projects.length === 0) && (
        <div className="empty-state">
          <p>
            {isReadOnly 
              ? 'Жобалар жоқ.' 
              : 'Әзірге жоба жоқ. Бірінші жобаңызды қосыңыз!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ProjectsSection;
