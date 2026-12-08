// test declara casos E2E; expect incluye reintentos automáticos sobre el DOM y la URL
import { test, expect } from '@playwright/test';

// Playwright crea una pestaña aislada (page) en Chromium para cada test
test('navega desde la home pública a FAQs y muestra el botón Iniciar', async ({ page }) => {
  // Resuelve '/' contra baseURL en playwright.config.ts (ej. http://localhost:5173)
    await page.goto('/');

  /* Localiza por rol accesible en vez de clases CSS para no acoplar el test al estilo */
    await expect(page.getByRole('button', { name: /iniciar/i })).toBeVisible();

  // Dispara un clic real sobre el <Link to="/FAQs"> renderizado en Navbar
    await page.getByRole('link', { name: /faqs/i }).click();

  // Verifica la navegación en el navegador; /i tolera diferencias de mayúsculas en la ruta
    await expect(page).toHaveURL(/\/FAQs/i);
});