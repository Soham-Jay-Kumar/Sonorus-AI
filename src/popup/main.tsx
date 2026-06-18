import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PopupApp } from '@/popup/PopupApp';
import { loadThemeSettings } from '@/services/themeStorage';
import { applyThemeToDocument } from '@/utils/theme';
import '@/index.css';

void loadThemeSettings().then(applyThemeToDocument);

const root = document.getElementById('root');
if (!root) throw new Error('Popup root element not found');

createRoot(root).render(
  <StrictMode>
    <PopupApp />
  </StrictMode>,
);
