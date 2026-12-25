import { useState } from 'react';
import { api } from './api.js';

function normalizePhone(value) {
  const trimmed = value.trim();
  if (/^\d{10}$/.test(trimmed)) return '+91' + trimmed;
  return trimmed.replace(/[\s()-]/g, '');
}

export default function PhoneOtpTest({ onBack, onLogin }) {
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
    const normalized = normalizePhone(phone);
    if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
      setError('Enter a valid phone number with country code, e.g. +91 9876543210.');
      return;
    }
    setBusy(true);
    try {
      await api.sendOtp(normalized);
      setPhone(normalized);
      setOtp('');
      setOtpSent(true);
      setNotice('TextBee accepted the OTP SMS request. Check your phone.');
    } catch (err) {
      setError(err.message || 'Could not send the OTP.');
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    setBusy(true);
    try {
      const result = await api.verifyOtp(phone, otp);
      setUser({ phoneNumber: result.phoneNumber || phone });
      setOtp('');
      setNotice('Your phone number is verified. Village Seva login is ready.');
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="otp-test-shell">
    <section className="otp-test stack">
      <button type="button" className="light otp-back" onClick={onBack}>← Back</button>
      <div className="otp-heading">
        <span className="otp-mark">VS</span>
        <p className="otp-eyebrow">VILLAGE SEVA · SECURE LOGIN</p>
        <h1>Login with mobile</h1>
        <p>Verify your mobile number to sign in to Village Seva.</p>
      </div>

      {user ? <section className="otp-result" aria-live="polite">
        <span className="otp-success">✓</span>
        <h2>Phone verified</h2>
        <p>Your Village Seva account is now signed in.</p>
        <dl>
          <dt>Mobile number</dt><dd>{user.phoneNumber}</dd>
        </dl>
        <button type="button" disabled={busy} onClick={onLogin}>Continue to Village Seva</button>
      </section> : <>
        <form className="otp-form" onSubmit={sendCode}>
          <label htmlFor="otp-phone">Mobile number</label>
          <input id="otp-phone" type="tel" autoComplete="tel" inputMode="tel" value={phone}
            onChange={event => setPhone(event.target.value)} placeholder="+91 9876543210" required />
          <small>Enter your 10-digit Indian number or use the full international country code.</small>
          <button disabled={busy}>{busy ? 'Please wait…' : otpSent ? 'Resend OTP' : 'Send OTP'}</button>
        </form>

        {otpSent && <form className="otp-form" onSubmit={verifyCode}>
          <label htmlFor="otp-code">Verification code</label>
          <input id="otp-code" type="text" inputMode="numeric" autoComplete="one-time-code"
            maxLength={6} value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="6-digit OTP" required />
          <button disabled={busy || otp.length !== 6}>{busy ? 'Verifying…' : 'Verify and sign in'}</button>
        </form>}
      </>}

      {notice && <p className="otp-notice" role="status">{notice}</p>}
      {error && <p className="otp-error" role="alert">{error}</p>}
      <p className="otp-disclaimer">OTP is generated and verified by Village Seva. TextBee is used only to deliver the SMS. Your existing device login remains available.</p>
    </section>
  </main>;
}
