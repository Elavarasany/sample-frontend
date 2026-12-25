import { useEffect, useState } from 'react';
import { account } from './lib/appwrite.js';
import { ID } from 'appwrite';

function normalizePhone(value) {
  const trimmed = value.trim();
  if (/^\d{10}$/.test(trimmed)) return '+91' + trimmed;
  return trimmed.replace(/[\s()-]/g, '');
}

export default function PhoneOtpTest({ onBack }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    account.get()
      .then(value => { if (active) setUser(value); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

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
      const token = await account.createPhoneToken({ userId: ID.unique(), phone: normalized });
      setPhone(normalized);
      setTokenId(token.$id);
      setNotice('OTP request accepted. Check your phone for the Appwrite verification code.');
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
      await account.createSession({ tokenId, secret: otp });
      const value = await account.get();
      setUser(value);
      setOtp('');
      setNotice('Phone number verified. Appwrite session created successfully.');
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setError('');
    try {
      await account.deleteSession({ sessionId: 'current' });
      setUser(null);
      setTokenId('');
      setOtp('');
      setNotice('Appwrite test session signed out.');
    } catch (err) {
      setError(err.message || 'Could not sign out.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="otp-test-shell">
    <section className="otp-test stack">
      <button type="button" className="light otp-back" onClick={onBack}>← Back</button>
      <div className="otp-heading">
        <span className="otp-mark">VS</span>
        <p className="otp-eyebrow">VILLAGE SEVA · AUTH TEST</p>
        <h1>Mobile OTP login</h1>
        <p>Verify a phone number using Appwrite SMS authentication.</p>
      </div>

      {user ? <section className="otp-result" aria-live="polite">
        <span className="otp-success">✓</span>
        <h2>Phone verified</h2>
        <p>Appwrite account session is active.</p>
        <dl>
          <dt>Phone</dt><dd>{user.phone || phone || 'Not returned'}</dd>
          <dt>Appwrite user ID</dt><dd>{user.$id}</dd>
        </dl>
        <button type="button" className="light" disabled={busy} onClick={signOut}>Sign out of test session</button>
      </section> : <>
        <form className="otp-form" onSubmit={sendCode}>
          <label htmlFor="otp-phone">Mobile number</label>
          <input id="otp-phone" type="tel" autoComplete="tel" inputMode="tel" value={phone}
            onChange={event => setPhone(event.target.value)} placeholder="+91 9876543210" required />
          <small>Use the full country code. Indian 10-digit numbers are automatically prefixed with +91.</small>
          <button disabled={busy}>{busy ? 'Please wait…' : tokenId ? 'Resend OTP' : 'Send OTP'}</button>
        </form>

        {tokenId && <form className="otp-form" onSubmit={verifyCode}>
          <label htmlFor="otp-code">Verification code</label>
          <input id="otp-code" type="text" inputMode="numeric" autoComplete="one-time-code"
            maxLength={6} value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="6-digit OTP" required />
          <button disabled={busy || otp.length !== 6}>{busy ? 'Verifying…' : 'Verify and sign in'}</button>
        </form>}
      </>}

      {notice && <p className="otp-notice" role="status">{notice}</p>}
      {error && <p className="otp-error" role="alert">{error}</p>}
      <p className="otp-disclaimer">Test only: this creates an Appwrite session. It does not change Village Seva backend login or replace the existing device token.</p>
    </section>
  </main>;
}
