import React, { useState, useEffect, useMemo } from 'react';
import {
  FaUser,
  FaLock,
  FaEnvelope,
  FaSignInAlt,
  FaUserPlus,
  FaEye,
  FaEyeSlash,
  FaTimes,
  FaCheckCircle,
  FaExclamationTriangle
} from 'react-icons/fa';
import '../style/AuthForm.css';
import '../style/AuthFormToast.css';

const AUTH_API = 'http://localhost:8080/api/auth';

const AuthForm = ({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  handleLogin,
  handleRegister,
  loading
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const [screen, setScreen] = useState('auth'); 
  const [resetCode, setResetCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const [toast, setToast] = useState({ open: false, type: 'success', message: '' });

  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);

  const anyLoading = useMemo(() => loading || resetLoading, [loading, resetLoading]);

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 300);
    return () => clearTimeout(timer);
  }, [authMode, screen]);

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      setToast((t) => ({ ...t, open: false }));
    }, 3500);
  };

  const triggerShake = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  };

  const setFieldError = (field, message) => {
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const clearAllErrors = () => setErrors({});

  const validateAuth = () => {
    const e = {};

    if (authMode === 'register') {
      if (!authForm.email?.trim()) e.email = 'Email енгізіңіз';
      else if (!/^\S+@\S+\.\S+$/.test(authForm.email.trim())) e.email = 'Email форматы қате';
    }

    if (!authForm.username?.trim()) e.username = authMode === 'login' ? 'Логин немесе email енгізіңіз' : 'Пайдаланушы атын енгізіңіз';
    if (!authForm.password?.trim()) e.password = 'Құпия сөзді енгізіңіз';

    if (authMode === 'register') {
      if (!authForm.confirmPassword?.trim()) e.confirmPassword = 'Құпия сөзді қайталаңыз';
      else if (authForm.password !== authForm.confirmPassword) e.confirmPassword = 'Құпия сөздер сәйкес емес';
      else if ((authForm.password || '').length < 6) e.password = 'Құпия сөз кемінде 6 таңба болсын';
    }

    return e;
  };

  const validateForgot = () => {
    const e = {};
    if (!authForm.email?.trim()) e.email = 'Email енгізіңіз';
    else if (!/^\S+@\S+\.\S+$/.test(authForm.email.trim())) e.email = 'Email форматы қате';
    return e;
  };

  const validateReset = () => {
    const e = {};
    if (!resetCode.trim()) e.resetCode = 'Кодты енгізіңіз';
    if (!resetNewPassword.trim()) e.resetNewPassword = 'Жаңа құпия сөзді енгізіңіз';
    else if (resetNewPassword.length < 6) e.resetNewPassword = 'Кемінде 6 таңба';
    if (!resetConfirmPassword.trim()) e.resetConfirmPassword = 'Қайталап енгізіңіз';
    else if (resetNewPassword !== resetConfirmPassword) e.resetConfirmPassword = 'Сәйкес келмейді';
    return e;
  };

  const handleSubmit = async () => {
    if (screen !== 'auth') return;

    clearAllErrors();
    const e = validateAuth();
    if (Object.keys(e).length) {
      setErrors(e);
      triggerShake();
      showToast('error', 'Форманы дұрыс толтырыңыз');
      return;
    }

    try {
      const fn = authMode === 'login' ? handleLogin : handleRegister;
      const res = fn?.();
      if (res && typeof res.then === 'function') await res;

      showToast('success', authMode === 'login' ? 'Сәтті кірдіңіз' : 'Тіркелу сәтті аяқталды');
    } catch (err) {
      console.error('Auth submit error:', err);
      triggerShake();

      const msg =
        err?.message ||
        err?.response?.data?.message ||
        'Операция сәтсіз аяқталды. Қайта көріңіз.';

      showToast('error', msg);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key !== 'Enter') return;

    if (screen === 'auth') handleSubmit();
    else if (screen === 'forgot') handlePasswordResetRequest();
    else if (screen === 'reset') handlePasswordResetConfirm();
  };

  const goToAuthScreen = () => {
    setScreen('auth');
    setResetCode('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    clearAllErrors();
  };

  const goToLogin = () => {
    setAuthMode('login');
    goToAuthScreen();
  };

  const handlePasswordResetRequest = async () => {
    clearAllErrors();
    const e = validateForgot();
    if (Object.keys(e).length) {
      setErrors(e);
      triggerShake();
      showToast('error', 'Email дұрыс емес');
      return;
    }

    try {
      setResetLoading(true);

      const response = await fetch(`${AUTH_API}/password-reset/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authForm.email.trim() })
      });

      if (response.ok) {
        showToast('success', 'Код email-ге жіберілді. Почтаңызды тексеріңіз');
        setScreen('reset');
      } else {
        const errText = await response.text();
        triggerShake();
        showToast('error', errText || 'Код жіберу сәтсіз аяқталды');
      }
    } catch (error) {
      console.error('Password reset request error:', error);
      triggerShake();
      showToast('error', 'Серверге қосылу мүмкін болмады');
    } finally {
      setResetLoading(false);
    }
  };

  const handlePasswordResetConfirm = async () => {
    clearAllErrors();
    const e = validateReset();
    if (Object.keys(e).length) {
      setErrors(e);
      triggerShake();
      showToast('error', 'Мәліметтер қате немесе толық емес');
      return;
    }

    try {
      setResetLoading(true);

      const response = await fetch(`${AUTH_API}/password-reset/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authForm.email.trim(),
          code: resetCode.trim(),
          newPassword: resetNewPassword
        })
      });

      if (response.ok) {
        showToast('success', 'Құпия сөз сәтті өзгертілді');

        setAuthForm({
          ...authForm,
          password: resetNewPassword,
          confirmPassword: ''
        });

        setResetCode('');
        setResetNewPassword('');
        setResetConfirmPassword('');
        setScreen('auth');
        setAuthMode('login');
      } else {
        const errText = await response.text();
        triggerShake();
        showToast('error', errText || 'Құпия сөзді өзгерту сәтсіз');
      }
    } catch (error) {
      console.error('Password reset confirm error:', error);
      triggerShake();
      showToast('error', 'Серверге қосылу мүмкін болмады');
    } finally {
      setResetLoading(false);
    }
  };

  const inputClass = (field, hasValue) =>
    `${hasValue ? 'filled' : ''} ${errors[field] ? 'input-error' : ''}`.trim();

  return (
    <div className="auth-container">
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

      <div className={`auth-card ${isAnimating ? 'card-switch' : ''} ${shake ? 'shake' : ''}`}>
        <div className="auth-decoration">
          <div className="decoration-circle circle-1"></div>
          <div className="decoration-circle circle-2"></div>
          <div className="decoration-circle circle-3"></div>
        </div>

        <div className="auth-header">
          <div className="logo-container">
            <div className="logo-icon">
              <FaUser />
            </div>
            <h1>E-Portfolio</h1>
          </div>

          <p className="auth-subtitle">
            {screen === 'auth'
              ? (authMode === 'login' ? 'Жеке кабинетіңізге қош келдіңіз' : 'Жаңа аккаунт тіркеңіз')
              : (screen === 'forgot'
                ? 'Құпия сөзді қалпына келтіру үшін email енгізіңіз'
                : 'Email-ге келген кодты және жаңа құпия сөзді енгізіңіз')}
          </p>
        </div>

        {screen === 'auth' && (
          <div className="auth-tabs">
            <button
              className={`auth-tab ${authMode === 'login' ? 'active' : ''}`}
              onClick={() => { setAuthMode('login'); clearAllErrors(); }}
              disabled={anyLoading}
            >
              <FaSignInAlt className="tab-icon" />
              <span>Кіру</span>
            </button>
            <button
              className={`auth-tab ${authMode === 'register' ? 'active' : ''}`}
              onClick={() => { setAuthMode('register'); clearAllErrors(); }}
              disabled={anyLoading}
            >
              <FaUserPlus className="tab-icon" />
              <span>Тіркелу</span>
            </button>
          </div>
        )}

        <div className="auth-form">
          {screen === 'auth' && (
            <>
              {authMode === 'register' && (
                <div className="form-group">
                  <label>
                    <FaEnvelope className="input-icon" />
                    Email
                  </label>
                  <div className="input-with-icon">
                    <input
                      type="email"
                      value={authForm.email}
                      onChange={(e) => {
                        setAuthForm({ ...authForm, email: e.target.value });
                        clearFieldError('email');
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder="email@example.com"
                      className={inputClass('email', !!authForm.email)}
                    />
                  </div>
                  {errors.email && <div className="field-error">{errors.email}</div>}
                </div>
              )}

              <div className="form-group">
                <label>
                  <FaUser className="input-icon" />
                  {authMode === 'login' ? 'Логин немесе Email' : 'Пайдаланушы аты'}
                </label>
                <div className="input-with-icon">
                  <input
                    type="text"
                    value={authForm.username}
                    onChange={(e) => {
                      setAuthForm({ ...authForm, username: e.target.value });
                      clearFieldError('username');
                    }}
                    onKeyPress={handleKeyPress}
                    placeholder={authMode === 'login' ? 'Логин немесе email' : 'Пайдаланушы аты'}
                    className={inputClass('username', !!authForm.username)}
                  />
                </div>
                {errors.username && <div className="field-error">{errors.username}</div>}
              </div>

              <div className="form-group">
                <label>
                  <FaLock className="input-icon" />
                  Құпия сөз
                </label>
                <div className="input-with-icon password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={authForm.password}
                    onChange={(e) => {
                      setAuthForm({ ...authForm, password: e.target.value });
                      clearFieldError('password');
                    }}
                    onKeyPress={handleKeyPress}
                    placeholder="Құпия сөз"
                    className={inputClass('password', !!authForm.password)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={anyLoading}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.password && <div className="field-error">{errors.password}</div>}
              </div>

              {authMode === 'register' && (
                <div className="form-group">
                  <label>
                    <FaLock className="input-icon" />
                    Құпия сөзді қайталау
                  </label>
                  <div className="input-with-icon password-input">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={authForm.confirmPassword}
                      onChange={(e) => {
                        setAuthForm({ ...authForm, confirmPassword: e.target.value });
                        clearFieldError('confirmPassword');
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder="Құпия сөзді қайталау"
                      className={inputClass('confirmPassword', !!authForm.confirmPassword)}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={anyLoading}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {errors.confirmPassword && <div className="field-error">{errors.confirmPassword}</div>}
                </div>
              )}

              {authMode === 'login' && (
                <div className="forgot-password-row">
                  <button
                    type="button"
                    className="forgot-password-link"
                    disabled={anyLoading}
                    onClick={() => {
                      clearAllErrors();
                      if (!authForm.email && authForm.username && authForm.username.includes('@')) {
                        setAuthForm({ ...authForm, email: authForm.username });
                      }
                      setScreen('forgot');
                    }}
                  >
                    Құпия сөзді ұмыттыңыз ба?
                  </button>
                </div>
              )}

              <button
                className={`auth-submit-btn ${loading ? 'loading' : ''}`}
                onClick={handleSubmit}
                disabled={loading}
              >
                <span className="btn-content">
                  {loading ? (
                    <>
                      <div className="spinner"></div>
                      <span>Жүктелуде...</span>
                    </>
                  ) : (
                    <>
                      {authMode === 'login' ? <FaSignInAlt /> : <FaUserPlus />}
                      <span>{authMode === 'login' ? 'Кіру' : 'Тіркелу'}</span>
                    </>
                  )}
                </span>
              </button>
            </>
          )}

          {screen === 'forgot' && (
            <>
              <div className="form-group">
                <label>
                  <FaEnvelope className="input-icon" />
                  Тіркелген email
                </label>
                <div className="input-with-icon">
                  <input
                    type="email"
                    value={authForm.email}
                    onChange={(e) => {
                      setAuthForm({ ...authForm, email: e.target.value });
                      clearFieldError('email');
                    }}
                    onKeyPress={handleKeyPress}
                    placeholder="email@example.com"
                    className={inputClass('email', !!authForm.email)}
                  />
                </div>
                {errors.email && <div className="field-error">{errors.email}</div>}
              </div>

              <div className="forgot-actions-row">
                <button type="button" className="secondary-btn" onClick={goToLogin} disabled={resetLoading}>
                  Артқа
                </button>

                <button
                  className={`auth-submit-btn ${resetLoading ? 'loading' : ''}`}
                  onClick={handlePasswordResetRequest}
                  disabled={resetLoading}
                >
                  <span className="btn-content">
                    {resetLoading ? (
                      <>
                        <div className="spinner"></div>
                        <span>Жіберілуде...</span>
                      </>
                    ) : (
                      <>
                        <FaEnvelope />
                        <span>Код жіберу</span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </>
          )}

          {screen === 'reset' && (
            <>
              <div className="form-group">
                <label>
                  <FaEnvelope className="input-icon" />
                  Email
                </label>
                <div className="input-with-icon">
                  <input type="email" value={authForm.email} disabled className="filled" />
                </div>
              </div>

              <div className="form-group">
                <label>
                  <FaLock className="input-icon" />
                  Email-ге келген код
                </label>
                <div className="input-with-icon">
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(e) => {
                      setResetCode(e.target.value);
                      clearFieldError('resetCode');
                    }}
                    onKeyPress={handleKeyPress}
                    placeholder="6 таңбалы код"
                    className={inputClass('resetCode', !!resetCode)}
                  />
                </div>
                {errors.resetCode && <div className="field-error">{errors.resetCode}</div>}
              </div>

              <div className="form-group">
                <label>
                  <FaLock className="input-icon" />
                  Жаңа құпия сөз
                </label>
                <div className="input-with-icon password-input">
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    value={resetNewPassword}
                    onChange={(e) => {
                      setResetNewPassword(e.target.value);
                      clearFieldError('resetNewPassword');
                    }}
                    onKeyPress={handleKeyPress}
                    placeholder="Жаңа құпия сөз"
                    className={inputClass('resetNewPassword', !!resetNewPassword)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    disabled={anyLoading}
                  >
                    {showResetPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.resetNewPassword && <div className="field-error">{errors.resetNewPassword}</div>}
              </div>

              <div className="form-group">
                <label>
                  <FaLock className="input-icon" />
                  Жаңа құпия сөзді қайталау
                </label>
                <div className="input-with-icon password-input">
                  <input
                    type={showResetConfirmPassword ? 'text' : 'password'}
                    value={resetConfirmPassword}
                    onChange={(e) => {
                      setResetConfirmPassword(e.target.value);
                      clearFieldError('resetConfirmPassword');
                    }}
                    onKeyPress={handleKeyPress}
                    placeholder="Жаңа құпия сөзді қайталау"
                    className={inputClass('resetConfirmPassword', !!resetConfirmPassword)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                    disabled={anyLoading}
                  >
                    {showResetConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.resetConfirmPassword && <div className="field-error">{errors.resetConfirmPassword}</div>}
              </div>

              <div className="forgot-actions-row">
                <button type="button" className="secondary-btn" onClick={() => { setScreen('forgot'); clearAllErrors(); }} disabled={resetLoading}>
                  Артқа
                </button>

                <button
                  className={`auth-submit-btn ${resetLoading ? 'loading' : ''}`}
                  onClick={handlePasswordResetConfirm}
                  disabled={resetLoading}
                >
                  <span className="btn-content">
                    {resetLoading ? (
                      <>
                        <div className="spinner"></div>
                        <span>Өзгертілуде...</span>
                      </>
                    ) : (
                      <>
                        <FaLock />
                        <span>Құпия сөзді өзгерту</span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
