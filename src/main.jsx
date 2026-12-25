import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { client } from './lib/appwrite.js';
import './styles.css';

client.ping()
  .then(() => console.info('[Appwrite] Project connection successful.'))
  .catch((error) => console.error('[Appwrite] Project connection failed:', error));

createRoot(document.getElementById('root')).render(<App />);
