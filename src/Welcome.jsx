import { useState } from 'react';
import VillageScene from './VillageScene.jsx';
import PhoneOtpTest from './PhoneOtpTest.jsx';
import './welcome.css';

function WelcomeIcon({ name }) {
  const paths = {
    replay: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function Welcome({ t, skip, onLogin }) {
  const [showLogin, setShowLogin] = useState(false);
  const [replay, setReplay] = useState(0);
  if (showLogin) return <PhoneOtpTest onBack={() => setShowLogin(false)} onLogin={onLogin} />;
  return <section className="welcome-screen welcome-entry">
    <div className="welcome-scene" key={replay} aria-hidden="true">
      <VillageScene />
      <div className="welcome-scrim" />
    </div>
    <div className="welcome-top">
      <span aria-hidden="true" />
      <button className="welcome-replay" type="button" aria-label="Replay page animation" onClick={() => setReplay(n => n + 1)}><WelcomeIcon name="replay" /></button>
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
