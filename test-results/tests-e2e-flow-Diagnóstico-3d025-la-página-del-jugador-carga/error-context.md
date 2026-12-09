# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e-flow.spec.js >> Diagnóstico jugador XmasGames >> verificar que la página del jugador carga
- Location: tests\e2e-flow.spec.js:9:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('app-root')
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" locator('app-root') with timeout 5000ms
  - waiting for locator('app-root')
    14 × locator resolved to <app-root ng-version="22.3.0">…</app-root>
       - unexpected value "hidden"

```

# Test source

```ts
  1  | const { test, expect } = require('@playwright/test');
  2  | 
  3  | test.use({ ignoreHTTPSErrors: true });
  4  | 
  5  | test.describe('Diagnóstico jugador XmasGames', () => {
  6  |   const BASE_URL = 'https://xmasgames.miasma.dev';
  7  |   const suffix = Date.now().toString().slice(-6);
  8  | 
  9  |   test('verificar que la página del jugador carga', async ({ page }) => {
  10 |     const teamName = `Equipo Diag ${suffix}`;
  11 | 
  12 |     // Primero crear equipo desde master
  13 |     await page.goto(BASE_URL + '/master', { waitUntil: 'domcontentloaded', timeout: 30000 });
  14 |     await expect(page.locator('.master')).toBeVisible({ timeout: 10000 });
  15 | 
  16 |     await page.locator('input[placeholder="Nombre del equipo"]').fill(teamName);
  17 |     await page.locator('button:has-text("+ Agregar")').click();
  18 |     await page.waitForTimeout(1000);
  19 | 
  20 |     const teamItem = page.locator('.team-item').filter({ hasText: teamName });
  21 |     await expect(teamItem).toBeVisible();
  22 | 
  23 |     // Obtener URL del jugador
  24 |     const teamDivs = teamItem.locator('div');
  25 |     const divCount = await teamDivs.count();
  26 |     let playerUrl = null;
  27 |     for (let i = 0; i < divCount; i++) {
  28 |       const text = await teamDivs.nth(i).textContent();
  29 |       const match = text && text.match(/https:\/\/xmasgames\.miasma\.dev\/player\/[^\s]+/);
  30 |       if (match) { playerUrl = match[0]; break; }
  31 |     }
  32 |     console.log('URL jugador:', playerUrl);
  33 |     expect(playerUrl).not.toBeNull();
  34 | 
  35 |     // Capturar errores de consola
  36 |     const consoleErrors = [];
  37 |     page.on('console', msg => {
  38 |       if (msg.type() === 'error') {
  39 |         consoleErrors.push(msg.text());
  40 |       }
  41 |     });
  42 | 
  43 |     // Ir a la página del jugador en la misma pestaña
  44 |     await page.goto(playerUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  45 | 
  46 |     // Esperar un poco para que Angular cargue
  47 |     await page.waitForTimeout(3000);
  48 | 
  49 |     // Ver qué hay en la página
  50 |     const bodyText = await page.locator('body').textContent();
  51 |     console.log('Contenido body:', bodyText?.substring(0, 500));
  52 | 
  53 |     const appRoot = page.locator('app-root');
  54 |     console.log('app-root visible:', await appRoot.isVisible());
  55 | 
  56 |     const player = page.locator('.player');
  57 |     console.log('.player visible:', await player.isVisible());
  58 | 
  59 |     console.log('Errores de consola:', consoleErrors);
  60 | 
  61 |     // Tomar screenshot para diagnóstico
  62 |     await page.screenshot({ path: 'test-results/player-page.png', fullPage: true });
  63 | 
  64 |     // Si hay .player, el test pasa; si no, al menos tenemos diagnóstico
  65 |     if (await player.isVisible()) {
  66 |       await expect(player).toBeVisible();
  67 |     } else {
  68 |       // Al menos verificar que la página cargó algo
> 69 |       await expect(page.locator('app-root')).toBeVisible();
     |                                              ^ Error: expect(locator).toBeVisible() failed
  70 |     }
  71 |   });
  72 | 
  73 |   test('todos los juegos son seleccionables', async ({ page }) => {
  74 |     await page.goto(BASE_URL + '/master', { waitUntil: 'domcontentloaded', timeout: 30000 });
  75 |     const gameCards = page.locator('.game-card');
  76 |     const count = await gameCards.count();
  77 |     console.log('Total juegos:', count);
  78 | 
  79 |     for (let i = 0; i < Math.min(5, count); i++) {
  80 |       await gameCards.nth(i).click();
  81 |       await page.waitForTimeout(300);
  82 |       expect(await page.locator('.game-card.selected').count()).toBeGreaterThanOrEqual(1);
  83 |     }
  84 |   });
  85 | });
  86 | 
```