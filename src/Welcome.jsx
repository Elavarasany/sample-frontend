import { useState } from 'react';
import PhoneOtpTest from './PhoneOtpTest.jsx';
import './welcome.css';

export default function Welcome({ t, skip, onLogin }) {
  const [showLogin, setShowLogin] = useState(false);
  if (showLogin) return <PhoneOtpTest onBack={() => setShowLogin(false)} onLogin={onLogin} />;
  return <section className="welcome-screen welcome-entry">
    <div className="welcome-scene" aria-hidden="true">
      <img className="welcome-original" src="/welcome-field.png" alt="" />
      <div className="welcome-scrim" />
    </div>
    <div className="welcome-content">
      <div className="welcome-brand">
        <div className="welcome-emblem"><img src="/village-seva-logo.png" alt="" /></div>
        <h1>Village Seva</h1>
      </div>
      <div className="welcome-actions">
        <button className="welcome-start" type="button" onClick={() => setShowLogin(true)}>Login with mobile</button>
        <button className="welcome-skip" type="button" onClick={skip}>Skip for now</button>
      </div>
    </div>
  </section>;
}
