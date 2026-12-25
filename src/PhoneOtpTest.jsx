import { useState } from 'react';
import { api } from './api.js';

function normalizePhone(value) {
  return '+91' + value;
}

export default function PhoneOtpTest({ t = s => s, onBack, onLogin }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const sendCode = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError(t('Enter a valid 10-digit Indian mobile number.'));
      return;
    }
    const normalized = normalizePhone(phone);
    setBusy(true);
    try {
      await api.sendOtp(normalized);
      setOtp('');
      setOtpSent(true);
      setNotice(t('TextBee accepted the OTP SMS request. Check your phone.'));
    } catch (err) {
      setError(err.message || t('Could not send the OTP.'));
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!/^\d{6}$/.test(otp)) {
      setError(t('Enter the 6-digit verification code.'));
      return;
    }
    setBusy(true);
    try {
      const normalized = normalizePhone(phone);
      const result = await api.verifyOtp(normalized, otp);
      setUser({ phoneNumber: result.phoneNumber || normalized });
      setOtp('');
      setNotice(t('Your phone number is verified. Village Seva login is ready.'));
    } catch (err) {
      setError(err.message || t('OTP verification failed.'));
    } finally {
      setBusy(false);
    }
  };

  return <main className="otp-test-shell">
    <section className="otp-test stack">
      <button type="button" className="light otp-back" onClick={onBack}>← Back</button>
      <div className="otp-heading">
        <div className="otp-logo"><img src="/village-seva-logo.png" alt="Village Seva" /></div>
        <p className="otp-eyebrow">{t('VILLAGE SEVA · SECURE LOGIN')}</p>
        <h1>{t('Login with mobile')}</h1>
        <p>{t('Verify your mobile number to sign in to Village Seva.')}</p>
      </div>

      {user ? <section className="otp-result" aria-live="polite">
        <span className="otp-success">✓</span>
        <h2>{t('Phone verified')}</h2>
        <p>{t('Your Village Seva account is now signed in.')}</p>
        <dl>
          <dt>{t('Mobile number')}</dt><dd>{user.phoneNumber}</dd>
        </dl>
        <button type="button" disabled={busy} onClick={onLogin}>{t('Continue to Village Seva')}</button>
      </section> : <>
        <form className="otp-form" onSubmit={sendCode}>
          <label htmlFor="otp-phone">{t('Mobile number')}</label>
          <div className="otp-phone-field">
            <span className="otp-country-code" aria-label="Country code India">+91</span>
            <input id="otp-phone" type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={10}
              value={phone} onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" required />
          </div>
          <small>{t('Enter your 10-digit Indian mobile number. +91 is added automatically.')}</small>
          <button disabled={busy}>{busy ? t('Please wait…') : otpSent ? t('Resend OTP') : t('Send OTP')}</button>
        </form>

        {otpSent && <form className="otp-form" onSubmit={verifyCode}>
          <label htmlFor="otp-code">{t('Verification code')}</label>
          <input id="otp-code" type="text" inputMode="numeric" autoComplete="one-time-code"
            maxLength={6} value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="6-digit OTP" required />
          <button disabled={busy || otp.length !== 6}>{busy ? t('Verifying…') : t('Verify and sign in')}</button>
        </form>}
      </>}

      {notice && <p className="otp-notice" role="status">{notice}</p>}
      {error && <p className="otp-error" role="alert">{error}</p>}
      <p className="otp-disclaimer">{t('Your verified mobile number is used to securely access your Village Seva account.')}</p>
    </section>
  </main>;
}
