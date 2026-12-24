import { useRef, useState } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { api } from './api.js';
import { getFirebaseAuth } from './firebase.js';

export default function MobileLogin({ t, onClose, onSuccess }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const verifier = useRef(null);

  async function send(event) {
    event.preventDefault();
    const value = phone.replace(/[\\s()-]/g, '');
    const number = value.startsWith('+') ? value : value.length === 10 ? '+91' + value : '';
    if (!/^\\+[1-9]\\d{7,14}$/.test(number)) { setError(t('Enter a valid mobile number.')); return; }
    setBusy(true); setError('');
    try {
      const auth = getFirebaseAuth();
      auth.languageCode = document.documentElement.lang === 'ta' ? 'ta' : 'en';
      if (!verifier.current) verifier.current = new RecaptchaVerifier(auth, 'welcome-recaptcha', { size: 'invisible' });
      setConfirmation(await signInWithPhoneNumber(auth, number, verifier.current));
    } catch (e) {
      verifier.current?.clear(); verifier.current = null; setError(e.message || t('Could not send OTP.'));
    } finally { setBusy(false); }
  }

  async function verify(event) {
    event.preventDefault();
    if (!/^\\d{6}$/.test(otp)) { setError(t('Enter the 6-digit OTP.')); return; }
    setBusy(true); setError('');
    try {
      const result = await confirmation.confirm(otp);
      await api.firebaseLogin(await result.user.getIdToken(true));
      onSuccess();
    } catch (e) { setError(e.message || t('OTP verification failed.')); }
    finally { setBusy(false); }
  }

  return <div className="welcome-login-backdrop">
    <section className="welcome-login-panel" role="dialog" aria-modal="true">
      <button className="welcome-login-close" type="button" onClick={onClose}>×</button>
      <h2>{t('Login with mobile')}</h2>
      <p>{t('Sign in securely using a one-time password.')}</p>
      {!confirmation ? <form onSubmit={send}>
        <label htmlFor="welcome-phone">{t('Mobile number')}</label>
        <input id="welcome-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" required />
        <div id="welcome-recaptcha" />
        <button className="welcome-login-submit" disabled={busy}>{busy ? t('Sending…') : t('Send OTP')}</button>
      </form> : <form onSubmit={verify}>
        <label htmlFor="welcome-otp">{t('Enter 6-digit OTP')}</label>
        <input id="welcome-otp" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e => setOtp(e.target.value.replace(/\\D/g, '').slice(0, 6))} maxLength={6} required />
        <button className="welcome-login-submit" disabled={busy || otp.length !== 6}>{busy ? t('Verifying…') : t('Verify & login')}</button>
        <button className="welcome-login-resend" type="button" onClick={() => { setConfirmation(null); setOtp(''); verifier.current?.clear(); verifier.current = null; }}>{t('Change number / resend')}</button>
      </form>}
      {error && <p className="welcome-login-error" role="alert">{error}</p>}
      <button className="welcome-login-cancel" type="button" onClick={onClose}>{t('Continue without login')}</button>
    </section>
  </div>;
}
