import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Se ejecuta antes de cada archivo de pruebas (ver "test" en vite.config.js)
afterEach(() => {
  cleanup();
  localStorage.clear();
});

// jsdom no trae matchMedia ni IntersectionObserver: versiones mínimas para las pruebas
window.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.IntersectionObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.scrollTo ??= () => {};
