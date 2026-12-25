import { useState } from 'react';
import { api } from './api.js';

const normalizePhone = value => '+91' + value;

export default function PhoneOtpTest({ t = s => s, onBack, onLogin }) {
  const [view, setView] = useState('login');
  const [stage, setStage] = useState('phone');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const changeView = next => {
    setView(next);
    setStage('phone');
    setPassword('');
    setConfirm('');
    setOtp('');
    setError('');
    setNotice('');
  };
  const validPhone = () => /^[6-9]\d{9}$/.test(phone);
  const sendCode = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!validPhone()) {
      setError(t('Enter a valid 10-digit Indian mobile number.'));
      return;
    }
    setBusy(true);
    try {
      await api.sendAuthOtp(normalizePhone(phone), view);
      setStage('otp');
      setOtp('');
      setNotice(t('TextBee accepted the OTP SMS request. Check your phone.'));
    } catch (err) {
      setError(err.message || t('Could not send the OTP.'));
    } finally { setBusy(false); }
  };
  const verifyCode = async event => {
    event.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp)) {
      setError(t('Enter the 6-digit verification code.'));
      return;
    }
    setBusy(true);
    try {
      await api.verifyAuthOtp(normalizePhone(phone), otp, view);
      setStage('password');
      setOtp('');
      setNotice(t('Mobile number verified. Create your password.'));
    } catch (err) {
      setError(err.message || t('OTP verification failed.'));
    } finally { setBusy(false); }
  };
  const submitPassword = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (password.length < 8 || password.length > 72) {
      setError(t('Password must be 8 to 72 characters.'));
      return;
    }
    if (password !== confirm) {
      setError(t('Passwords do not match.'));
      return;
    }
    setBusy(true);
    try {
      if (view === 'register') {
        await api.registerWithPassword(normalizePhone(phone), password);
        setNotice(t('Registration complete. You are signed in.'));
        onLogin?.();
      } else {
        await api.resetPassword(normalizePhone(phone), password);
        changeView('login');
        setNotice(t('Password reset successfully. Please log in.'));
      }
    } catch (err) {
      setError(err.message || t('Could not save password.'));
    } finally { setBusy(false); }
  };
  const login = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!validPhone() || !password) {
      setError(t('Enter your mobile number and password.'));
      return;
    }
    setBusy(true);
    try {
      await api.loginWithPassword(normalizePhone(phone), password);
      onLogin?.();
    } catch (err) {
      setError(err.message || t('Login failed.'));
    } finally { setBusy(false); }
  };

  const heading = view === 'login' ? t('Login with mobile')
    : view === 'register' ? t('Create your account') : t('Reset password');
  return <main className="otp-test-shell">
    <section className="otp-test stack">
      <button type="button" className="light otp-back" onClick={onBack}>← {t('Back')}</button>
      <div className="otp-heading">
        <div className="otp-logo"><img src="/village-seva-logo.png" alt="Village Seva" /></div>
        <p className="otp-eyebrow">{t('VILLAGE SEVA · SECURE LOGIN')}</p>
        <h1>{heading}</h1>
        <p>{view === 'login' ? t('Sign in with your mobile number and password.')
          : view === 'register' ? t('Verify your mobile number with OTP, then create a password.')
            : t('Verify your mobile number with OTP to reset your password.')}</p>
      </div>

      {view === 'login' && <form className="otp-form" onSubmit={login}>
        <label htmlFor="otp-phone">{t('Mobile number')}</label>
        <div className="otp-phone-field">
          <span className="otp-country-code" aria-label="Country code India">+91</span>
          <input id="otp-phone" type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={10}
            value={phone} onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" required />
        </div>
        <label htmlFor="login-password">{t('Password')}</label>
        <input id="login-password" type="password" autoComplete="current-password" value={password}
          onChange={event => setPassword(event.target.value)} required />
        <button disabled={busy}>{busy ? t('Please wait…') : t('Login')}</button>
        <div className="auth-links">
          <button type="button" className="link" onClick={() => changeView('forgot')}>{t('Forgot password?')}</button>
          <button type="button" className="link" onClick={() => changeView('register')}>{t('New user? Create account')}</button>
        </div>
      </form>}

      {view !== 'login' && stage === 'phone' && <form className="otp-form" onSubmit={sendCode}>
        <label htmlFor="otp-phone">{t('Mobile number')}</label>
        <div className="otp-phone-field">
          <span className="otp-country-code" aria-label="Country code India">+91</span>
          <input id="otp-phone" type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={10}
            value={phone} onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" required />
        </div>
        <small>{t('Enter your 10-digit Indian mobile number. +91 is added automatically.')}</small>
        <button disabled={busy}>{busy ? t('Please wait…') : t('Send OTP')}</button>
      </form>}

      {view !== 'login' && stage === 'otp' && <form className="otp-form" onSubmit={verifyCode}>
        <label htmlFor="otp-code">{t('Verification code')}</label>
        <input id="otp-code" type="text" inputMode="numeric" autoComplete="one-time-code"
          maxLength={6} value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="6-digit OTP" required />
        <button disabled={busy || otp.length !== 6}>{busy ? t('Verifying…') : t('Verify OTP')}</button>
        <button type="button" className="light" disabled={busy} onClick={() => setStage('phone')}>{t('Change mobile number')}</button>
      </form>}

      {view !== 'login' && stage === 'password' && <form className="otp-form" onSubmit={submitPassword}>
        <label htmlFor="new-password">{t('New password')}</label>
        <input id="new-password" type="password" autoComplete="new-password" minLength={8} maxLength={72}
          value={password} onChange={event => setPassword(event.target.value)} required />
        <label htmlFor="confirm-password">{t('Confirm password')}</label>
        <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} maxLength={72}
          value={confirm} onChange={event => setConfirm(event.target.value)} required />
        <small>{t('Use at least 8 characters.')}</small>
        <button disabled={busy}>{busy ? t('Please wait…') : view === 'register' ? t('Create account') : t('Reset password')}</button>
      </form>}

      {notice && <p className="otp-notice" role="status">{notice}</p>}
      {error && <p className="otp-error" role="alert">{error}</p>}
      <p className="otp-disclaimer">{t('OTP is used only for registration and password recovery. Normal login uses your password.')}</p>
    </section>
  </main>;
}
