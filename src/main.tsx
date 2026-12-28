import './fileReloadPreferences';
import '@fontsource/noto-serif/latin-400.css';
import '@fontsource/noto-serif/latin-600.css';
import '@fontsource/noto-serif/latin-700.css';
import '@fontsource/noto-serif/latin-400-italic.css';
import '@fontsource/noto-serif/vietnamese-400.css';
import '@fontsource/noto-serif/vietnamese-600.css';
import '@fontsource/noto-serif/vietnamese-700.css';
import '@fontsource/noto-serif/vietnamese-400-italic.css';
import '@fontsource/lora/latin-400.css';
import '@fontsource/lora/latin-600.css';
import '@fontsource/lora/latin-700.css';
import '@fontsource/lora/latin-400-italic.css';
import '@fontsource/lora/vietnamese-400.css';
import '@fontsource/lora/vietnamese-600.css';
import '@fontsource/lora/vietnamese-700.css';
import '@fontsource/lora/vietnamese-400-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/literata/400.css';
import '@fontsource/literata/400-italic.css';
import '@fontsource/literata/600.css';
import '@fontsource/literata/700.css';
import './styles/legacy-reader-fonts.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/liquid-glass.css';
import './styles/sanctuary-hero.css';
import './styles/cuboid-and-bridge.css';
import './styles/books-and-grid.css';
import './styles/modals-and-pages.css';
import './styles/responsive-mobile.css';
import './styles/reader.css';
import './styles/reader-covers.css';
import App from './App';
import './styles/library-pages.css';
import './styles/library-controls.css';
import './styles/sequoia.css';
import './styles/sequoia-library.css';
import './styles/sequoia-reader.css';

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
