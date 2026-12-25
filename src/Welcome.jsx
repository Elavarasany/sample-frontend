import { useState } from 'react';
import VillageScene from './VillageScene.jsx';
import PhoneOtpTest from './PhoneOtpTest.jsx';
import './welcome.css';

function WelcomeIcon({ name }) {
  const paths = {
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-5"/></>,
    replay: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></>,
    arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function Welcome({ t, lang, language, start, skip, onLogin }) {
  const [replay, setReplay] = useState(0);
  const [showOtpTest, setShowOtpTest] = useState(false);
  if (showOtpTest) return <PhoneOtpTest onBack={() => setShowOtpTest(false)} onLogin={onLogin} />;
  return <section className="welcome-screen" key={replay}>
    <div className="welcome-scene" aria-hidden="true"><VillageScene /><div className="welcome-scrim" /></div>
    <div className="welcome-top">
      <div className="welcome-trust"><WelcomeIcon name="shield" /><span>{t('No registration • No password needed')}</span></div>
      <button className="welcome-replay" type="button" aria-label={t('Replay page animation')} onClick={() => setReplay(n => n + 1)}><WelcomeIcon name="replay" /></button>
    </div>
    <div className="welcome-space" aria-hidden="true" />
    <div className="welcome-content">
      <div className="welcome-brand">
        <div className="welcome-emblem"><img src="/village-seva-logo.png" alt="" /></div>
        <h1>Village Seva</h1><p>{t('Find local workers and equipment easily')}</p>
      </div>
      <div className="welcome-languages">
        <div id="welcome-language-label">{t('Choose your language')}</div>
        <div className="welcome-language-options" role="radiogroup" aria-labelledby="welcome-language-label">
          <span className={'welcome-slider ' + (lang === 'ta' ? 'is-tamil' : '')} aria-hidden="true" />
          {[['en', 'English'], ['ta', 'தமிழ்']].map(([value, label]) => <button key={value} type="button" role="radio"
            aria-checked={lang === value} onClick={() => language(value)}>{label}</button>)}
        </div>
      </div>
      <div className="welcome-actions">
        <button className="welcome-start" type="button" onClick={start}>{t('Start')} <WelcomeIcon name="arrow" /></button>
        <button className="welcome-skip" type="button" onClick={skip}>{t('Skip')}</button>
        <button className="welcome-otp-test" type="button" onClick={() => setShowOtpTest(true)}>Login with mobile</button>
      </div>
    </div>
  </section>;
}
