import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import { FaTimes, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

import AuthForm from './components/AuthForm';
import Header from './components/Header';
import ExploreSection from './components/ExploreSection';
import AboutSection from './components/AboutSection';
import ProjectsSection from './components/ProjectsSection';
import AchievementsSection from './components/AchievementsSection';
import CertificatesSection from './components/CertificatesSection';
import Modal from './components/Modal';
import AdminPanel from './components/AdminPanel';

const PortfolioApp = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [viewMode, setViewMode] = useState('own');
  const [publicPortfolios, setPublicPortfolios] = useState([]);
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeTab, setActiveTab] = useState('about');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const [toast, setToast] = useState({ open: false, type: 'success', message: '' });
  const [pulse, setPulse] = useState('');
  const [shake, setShake] = useState(false);

  const API_URL = `${window.location.protocol}//${window.location.hostname}:8080/api/users`;

  const isAdmin = currentUser?.role === 'ADMIN';

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      setToast((t) => ({ ...t, open: false }));
    }, 3500);
  };

  const shakeNow = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  };

  const pulseNow = (type = 'success') => {
    setPulse(type);
    window.setTimeout(() => setPulse(''), 900);
  };

  const loadCurrentUser = async () => {
    if (!currentUser?.id) return;

    try {
      const response = await fetch(`${API_URL}/${currentUser.id}`);
      if (response.ok) {
        const user = await response.json();
        setCurrentUser(user);
      }
    } catch (error) {
      console.error('Пайдаланушыны жүктеу қатесі:', error);
      showToast('error', 'Пайдаланушыны жүктеу сәтсіз');
    }
  };

  const handleLogin = async () => {
    if (!authForm.username?.trim() || !authForm.password?.trim()) {
      shakeNow();
      showToast('error', 'Логин және құпия сөзді толтырыңыз');
      throw new Error('VALIDATION');
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: authForm.username.trim(),
          password: authForm.password
        })
      });

      if (response.ok) {
        const user = await response.json();
        setCurrentUser(user);
        setIsAuthenticated(true);
        pulseNow('success');
        showToast('success', 'Сәтті кірдіңіз');
        return user;
      } else {
        const errorText = await response.text();
        shakeNow();
        showToast('error', errorText || 'Логин немесе құпия сөз қате!');
        throw new Error(errorText || 'LOGIN_FAILED');
      }
    } catch (error) {
      if (error?.message === 'VALIDATION') throw error;
      console.error('Кіру қатесі:', error);
      shakeNow();
      showToast('error', 'Серверге қосылу мүмкін болмады.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!authForm.username?.trim() || !authForm.email?.trim() || !authForm.password?.trim()) {
      shakeNow();
      showToast('error', 'Барлық өрістерді толтырыңыз');
      throw new Error('VALIDATION');
    }

    if (!/^\S+@\S+\.\S+$/.test(authForm.email.trim())) {
      shakeNow();
      showToast('error', 'Email форматы қате');
      throw new Error('VALIDATION');
    }

    if (authForm.password !== authForm.confirmPassword) {
      shakeNow();
      showToast('error', 'Құпия сөздер сәйкес келмейді!');
      throw new Error('VALIDATION');
    }

    if (authForm.password.length < 6) {
      shakeNow();
      showToast('error', 'Құпия сөз кемінде 6 таңбадан тұруы керек');
      throw new Error('VALIDATION');
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: authForm.username.trim(),
          email: authForm.email.trim(),
          password: authForm.password
        })
      });

      if (response.ok) {
        pulseNow('success');
        showToast('success', 'Тіркелу сәтті! Енді кіруге болады');
        setAuthMode('login');
        setAuthForm({ username: '', email: '', password: '', confirmPassword: '' });
        return true;
      } else {
        const err = await response.text();
        shakeNow();
        showToast('error', err || 'Тіркелу сәтсіз аяқталды');
        throw new Error(err || 'REGISTER_FAILED');
      }
    } catch (error) {
      if (error?.message === 'VALIDATION') throw error;
      console.error('Тіркелу қатесі:', error);
      shakeNow();
      showToast('error', 'Серверге қосылу мүмкін болмады.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async (profileData) => {
    if (!currentUser?.id) return;

    try {
      setSaveLoading(true);
      const response = await fetch(`${API_URL}/${currentUser.id}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setCurrentUser(updatedUser);
        pulseNow('success');
        showToast('success', 'Профиль сақталды');
        return updatedUser;
      } else {
        const t = await response.text();
        shakeNow();
        showToast('error', t || 'Профильді сақтау сәтсіз аяқталды.');
        throw new Error(t || 'SAVE_PROFILE_FAILED');
      }
    } catch (error) {
      console.error('Профильді сақтау қатесі:', error);
      shakeNow();
      showToast('error', 'Серверге қосылу мүмкін болмады.');
      throw error;
    } finally {
      setSaveLoading(false);
    }
  };

  const saveProjects = async (projects) => {
    if (!currentUser?.id) return;

    try {
      setSaveLoading(true);
      const response = await fetch(`${API_URL}/${currentUser.id}/projects`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projects)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setCurrentUser(updatedUser);
        pulseNow('success');
        showToast('success', 'Жобалар сақталды');
        return updatedUser;
      } else {
        const t = await response.text();
        shakeNow();
        showToast('error', t || 'Жобаларды сақтау сәтсіз аяқталды.');
        throw new Error(t || 'SAVE_PROJECTS_FAILED');
      }
    } catch (error) {
      console.error('Жобаларды сақтау қатесі:', error);
      shakeNow();
      showToast('error', 'Серверге қосылу мүмкін болмады.');
      throw error;
    } finally {
      setSaveLoading(false);
    }
  };

  const saveAchievements = async (achievements) => {
    if (!currentUser?.id) return;

    try {
      setSaveLoading(true);
      const response = await fetch(`${API_URL}/${currentUser.id}/achievements`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(achievements)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setCurrentUser(updatedUser);
        pulseNow('success');
        showToast('success', 'Жетістіктер сақталды');
        return updatedUser;
      } else {
        const t = await response.text();
        shakeNow();
        showToast('error', t || 'Жетістіктерді сақтау сәтсіз аяқталды.');
        throw new Error(t || 'SAVE_ACHIEVEMENTS_FAILED');
      }
    } catch (error) {
      console.error('Жетістіктерді сақтау қатесі:', error);
      shakeNow();
      showToast('error', 'Серверге қосылу мүмкін болмады.');
      throw error;
    } finally {
      setSaveLoading(false);
    }
  };

  const saveCertificates = async (certificates) => {
    if (!currentUser?.id) return;

    try {
      setSaveLoading(true);
      const response = await fetch(`${API_URL}/${currentUser.id}/certificates`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(certificates)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setCurrentUser(updatedUser);
        pulseNow('success');
        showToast('success', 'Сертификаттар сақталды');
        return updatedUser;
      } else {
        const t = await response.text();
        shakeNow();
        showToast('error', t || 'Сертификаттарды сақтау сәтсіз аяқталды.');
        throw new Error(t || 'SAVE_CERTIFICATES_FAILED');
      }
    } catch (error) {
      console.error('Сертификаттарды сақтау қатесі:', error);
      shakeNow();
      showToast('error', 'Серверге қосылу мүмкін болмады.');
      throw error;
    } finally {
      setSaveLoading(false);
    }
  };

  const loadPublicPortfolios = async () => {
    try {
      const response = await fetch(`${API_URL}/public`);
      if (response.ok) {
        const publicUsers = await response.json();
        setPublicPortfolios(publicUsers);
      } else {
        shakeNow();
        showToast('error', 'Ашық портфолиоларды жүктеу сәтсіз');
      }
    } catch (error) {
      console.error('Ашық портфолиоларды жүктеу қатесі:', error);
      shakeNow();
      showToast('error', 'Ашық портфолиоларды жүктеу қатесі');
    }
  };

  useEffect(() => {
    if (isAuthenticated && viewMode === 'explore') {
      loadPublicPortfolios();
    }
  }, [isAuthenticated, viewMode]);

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setViewMode('own');
    setSelectedPortfolio(null);
    setAuthForm({ username: '', email: '', password: '', confirmPassword: '' });
    showToast('success', 'Шықтыңыз');
  };

  const handleViewPublicPortfolio = (user) => {
    setSelectedPortfolio(user);
    setViewMode('public');
    setActiveTab('about');
  };

  const handleBackToOwn = () => {
    setViewMode('own');
    setSelectedPortfolio(null);
    setActiveTab('about');
  };

  const handleProfileChange = async (field, value) => {
    if (!currentUser) return;

    const updatedProfile = {
      ...currentUser,
      [field]: value
    };

    setCurrentUser(updatedProfile);
    await saveProfile(updatedProfile);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (file && currentUser) {
      if (file.size > 5 * 1024 * 1024) {
        shakeNow();
        showToast('error', 'Файл өлшемі 5MB-тан аспауы керек');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const updatedProfile = {
          ...currentUser,
          avatar: reader.result
        };
        setCurrentUser(updatedProfile);
        await saveProfile(updatedProfile);
      };
      reader.onerror = () => {
        shakeNow();
        showToast('error', 'Файлды жүктеу кезінде қате пайда болды');
      };
      reader.readAsDataURL(file);
    }
  };

  const togglePublicVisibility = async () => {
    if (!currentUser) return;

    const updatedProfile = {
      ...currentUser,
      isPublic: !currentUser.isPublic
    };

    setCurrentUser(updatedProfile);
    await saveProfile(updatedProfile);
  };

  const handleOpenModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);
    setShowModal(true);

    if (item) {
      setFormData({ ...item });
    } else {
      setFormData({
        title: '',
        description: '',
        technologies: [],
        link: '',
        issuer: '',
        date: '',
        credentialId: ''
      });
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType('');
    setEditingItem(null);
    setFormData({});
  };

  const normalizeTechnologies = (tech) => {
    if (Array.isArray(tech)) return tech;
    if (typeof tech === 'string') {
      return tech.split(',').map(t => t.trim()).filter(Boolean);
    }
    return [];
  };

  const handleSaveProject = async () => {
    if (!currentUser || !formData.title?.trim()) {
      shakeNow();
      showToast('error', 'Жоба атауын толтырыңыз');
      return;
    }

    let updatedProjects;
    const newProject = {
      ...formData,
      id: editingItem ? editingItem.id : Date.now().toString(),
      title: formData.title.trim(),
      technologies: normalizeTechnologies(formData.technologies)
    };

    if (editingItem) {
      updatedProjects = currentUser.projects?.map(p =>
        p.id === editingItem.id ? newProject : p
      ) || [];
    } else {
      updatedProjects = [...(currentUser.projects || []), newProject];
    }

    setCurrentUser({
      ...currentUser,
      projects: updatedProjects
    });
    handleCloseModal();
    await saveProjects(updatedProjects);
  };

  const handleSaveAchievement = async () => {
    if (!currentUser || !formData.title?.trim()) {
      shakeNow();
      showToast('error', 'Жетістік атауын толтырыңыз');
      return;
    }

    let updatedAchievements;
    const newAchievement = {
      ...formData,
      id: editingItem ? editingItem.id : Date.now().toString(),
      title: formData.title.trim()
    };

    if (editingItem) {
      updatedAchievements = currentUser.achievements?.map(a =>
        a.id === editingItem.id ? newAchievement : a
      ) || [];
    } else {
      updatedAchievements = [...(currentUser.achievements || []), newAchievement];
    }

    setCurrentUser({
      ...currentUser,
      achievements: updatedAchievements
    });
    handleCloseModal();
    await saveAchievements(updatedAchievements);
  };

  const handleSaveCertificate = async () => {
    if (!currentUser || !formData.title?.trim() || !formData.issuer?.trim()) {
      shakeNow();
      showToast('error', 'Сертификат атауы мен берген мекемені толтырыңыз');
      return;
    }

    let updatedCertificates;
    const newCertificate = {
      ...formData,
      id: editingItem ? editingItem.id : Date.now().toString(),
      title: formData.title.trim(),
      issuer: formData.issuer.trim()
    };

    if (editingItem) {
      updatedCertificates = currentUser.certificates?.map(c =>
        c.id === editingItem.id ? newCertificate : c
      ) || [];
    } else {
      updatedCertificates = [...(currentUser.certificates || []), newCertificate];
    }

    setCurrentUser({
      ...currentUser,
      certificates: updatedCertificates
    });
    handleCloseModal();
    await saveCertificates(updatedCertificates);
  };

  const handleDelete = async (type, id) => {
    if (!currentUser) return;
    if (!window.confirm('Шынымен жойғыңыз келе ме?')) return;

    try {
      let updatedData;

      if (type === 'project') {
        updatedData = currentUser.projects?.filter(p => p.id !== id) || [];
        setCurrentUser({ ...currentUser, projects: updatedData });
        await saveProjects(updatedData);
        showToast('success', 'Жоба жойылды');
      }

      if (type === 'achievement') {
        updatedData = currentUser.achievements?.filter(a => a.id !== id) || [];
        setCurrentUser({ ...currentUser, achievements: updatedData });
        await saveAchievements(updatedData);
        showToast('success', 'Жетістік жойылды');
      }

      if (type === 'certificate') {
        updatedData = currentUser.certificates?.filter(c => c.id !== id) || [];
        setCurrentUser({ ...currentUser, certificates: updatedData });
        await saveCertificates(updatedData);
        showToast('success', 'Сертификат жойылды');
      }
    } catch (e) {
      shakeNow();
      showToast('error', 'Жою кезінде қате пайда болды');
    }
  };

  const handleImageUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        shakeNow();
        showToast('error', 'Файл өлшемі 5MB-тан аспауы керек');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, [field]: reader.result });
        showToast('success', 'Сурет жүктелді');
      };
      reader.onerror = () => {
        shakeNow();
        showToast('error', 'Файлды жүктеу кезінде қате пайда болды');
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredPortfolios = useMemo(() => {
    return publicPortfolios.filter(user => {
      const name = user.name || user.username || '';
      const title = user.title || '';
      const university = user.university || '';

      return (
        name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        university.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [publicPortfolios, searchQuery]);

  const displayData = viewMode === 'public' && selectedPortfolio ? selectedPortfolio : currentUser;
  const isReadOnly = viewMode === 'public';

  useEffect(() => {
    if (!isAuthenticated) return;
    loadCurrentUser();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className={`app-shell ${shake ? 'app-shake' : ''} ${pulse ? `app-pulse-${pulse}` : ''}`}>
        {toast.open && (
          <div className={`toast ${toast.type}`}>
            <div className="toast-icon">
              {toast.type === 'success' ? <FaCheckCircle /> : <FaExclamationTriangle />}
            </div>
            <div className="toast-message">{toast.message}</div>
            <button className="toast-close" onClick={() => setToast((t) => ({ ...t, open: false }))}>
              <FaTimes />
            </button>
          </div>
        )}

        <AuthForm
          authMode={authMode}
          setAuthMode={setAuthMode}
          authForm={authForm}
          setAuthForm={setAuthForm}
          handleLogin={handleLogin}
          handleRegister={handleRegister}
          loading={loading}
        />
      </div>
    );
  }

  return (
    <div className={`portfolio-container ${shake ? 'app-shake' : ''} ${pulse ? `app-pulse-${pulse}` : ''}`}>
      {toast.open && (
        <div className={`toast ${toast.type}`}>
          <div className="toast-icon">
            {toast.type === 'success' ? <FaCheckCircle /> : <FaExclamationTriangle />}
          </div>
          <div className="toast-message">{toast.message}</div>
          <button className="toast-close" onClick={() => setToast((t) => ({ ...t, open: false }))}>
            <FaTimes />
          </button>
        </div>
      )}

      {isAdmin && (
        <div className="admin-switch-bar">
          {viewMode !== 'admin' ? (
            <button
              type="button"
              className="admin-switch-btn"
              onClick={() => {
                setViewMode('admin');
                showToast('success', 'Админ панель ашылды');
              }}
            >
              Админ панельге өту
            </button>
          ) : (
            <button
              type="button"
              className="admin-switch-btn"
              onClick={() => {
                setViewMode('own');
                showToast('success', 'Қалыпты режимге өттіңіз');
              }}
            >
              Қалыпты режимге өту
            </button>
          )}
        </div>
      )}

      {viewMode === 'admin' && isAdmin ? (
        <AdminPanel currentUser={currentUser} />
      ) : (
        <>
          <Header
            viewMode={viewMode}
            setViewMode={setViewMode}
            loadPublicPortfolios={loadPublicPortfolios}
            handleBackToOwn={handleBackToOwn}
            currentUser={currentUser}
            handleLogout={handleLogout}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            displayData={displayData}
          />

          <main className="main-content">
            {viewMode === 'explore' && (
              <ExploreSection
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filteredPortfolios={filteredPortfolios}
                handleViewPublicPortfolio={handleViewPublicPortfolio}
              />
            )}

            {(viewMode === 'own' || viewMode === 'public') && activeTab === 'about' && displayData && (
              <AboutSection
                viewMode={viewMode}
                displayData={displayData}
                isReadOnly={isReadOnly}
                handleProfileChange={handleProfileChange}
                handleAvatarUpload={handleAvatarUpload}
                togglePublicVisibility={togglePublicVisibility}
              />
            )}

            {(viewMode === 'own' || viewMode === 'public') && activeTab === 'projects' && displayData && (
              <ProjectsSection
                viewMode={viewMode}
                displayData={displayData}
                isReadOnly={isReadOnly}
                handleOpenModal={handleOpenModal}
                handleDelete={handleDelete}
              />
            )}

            {(viewMode === 'own' || viewMode === 'public') && activeTab === 'achievements' && displayData && (
              <AchievementsSection
                viewMode={viewMode}
                displayData={displayData}
                isReadOnly={isReadOnly}
                handleOpenModal={handleOpenModal}
                handleDelete={handleDelete}
              />
            )}

            {(viewMode === 'own' || viewMode === 'public') && activeTab === 'certificates' && displayData && (
              <CertificatesSection
                viewMode={viewMode}
                displayData={displayData}
                isReadOnly={isReadOnly}
                handleOpenModal={handleOpenModal}
                handleDelete={handleDelete}
              />
            )}
          </main>

          {showModal && !isReadOnly && (
            <Modal
              showModal={showModal}
              modalType={modalType}
              editingItem={editingItem}
              formData={formData}
              setFormData={setFormData}
              handleCloseModal={handleCloseModal}
              handleSaveProject={handleSaveProject}
              handleSaveAchievement={handleSaveAchievement}
              handleSaveCertificate={handleSaveCertificate}
              handleImageUpload={handleImageUpload}
            />
          )}
        </>
      )}
    </div>
  );
};

export default PortfolioApp;
