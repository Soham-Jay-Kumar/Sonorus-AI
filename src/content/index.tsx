import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ContentApp } from '@/content/ContentApp';
import { loadThemeSettings } from '@/services/themeStorage';
import contentCss from '@/content/content.css?inline';
import { applyTheme } from '@/utils/theme';

const HOST_ID = 'sonorus-root';

function mount() {
  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.position = 'fixed';
  host.style.top = '0';
  host.style.left = '0';
  host.style.width = '0';
  host.style.height = '0';
  host.style.overflow = 'visible';
  host.style.zIndex = '2147483647';
  host.style.pointerEvents = 'none';
  host.style.userSelect = 'none';

  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = contentCss;
  shadow.appendChild(style);

  const appRoot = document.createElement('div');
  appRoot.style.pointerEvents = 'none';
  shadow.appendChild(appRoot);

  void loadThemeSettings().then((settings) => applyTheme(appRoot, settings));

  document.body.appendChild(host);

  createRoot(appRoot).render(
    <StrictMode>
      <ContentApp shadowHost={host} themeRoot={appRoot} />
    </StrictMode>,
  );
}

mount();
