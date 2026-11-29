import { test, expect } from '@playwright/test';

test.describe('Home page — structure', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('header: logo, CTA, menu with the sections', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'header CTA hidden on mobile');
    const header = page.locator('header');
    await expect(header.getByText('BM Studio').first()).toBeVisible();
    await expect(header.getByRole('link', { name: 'Обсудить проект' }).first()).toBeVisible();
    // no inline nav links in the bar; the sections live in the menu sheet
    await expect(header.locator('[data-menu]')).toBeHidden();
    await header.locator('[data-menu-toggle]').click();
    for (const name of ['Услуги', 'Работы', 'Процесс']) {
      await expect(header.locator('[data-menu]').getByRole('link', { name })).toBeVisible();
    }
  });

  test('hero: one sentence above a text-free live 3D card', async ({ page }) => {
    const h1 = page.locator('main h1');
    await expect(h1).toContainText('digital-студия');
    // nothing is laid over the scene
    await expect(page.locator('[data-hero-card] a, [data-hero-card] p, [data-hero-card] h1')).toHaveCount(0);
    // the scene mounts a canvas into the dark card once three.js loads
    await expect(page.locator('[data-hero-card] canvas')).toHaveCount(1, { timeout: 10_000 });
    await expect(page.locator('[data-hero-card]')).toHaveClass(/is-ready/);
  });

  test('statement: big line, 2-week prototype offer card, approach link', async ({ page }) => {
    const section = page.locator('[data-statement]');
    await expect(section.getByRole('heading', { name: /Идеи, которые/ })).toBeAttached();
    await expect(section.getByRole('link', { name: /Первый прототип/ })).toHaveAttribute('href', '#process');
    await expect(section.getByRole('link', { name: 'Наш подход' })).toHaveAttribute('href', '#process');
  });

  test('no horizontal overflow', async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('services: seven cards incl. SEO, GEO and audit, each with a demo', async ({ page }) => {
    const section = page.locator('#services');
    await expect(section.locator('[data-field]')).toHaveCount(7);
    await expect(section.getByRole('heading', { name: 'Удобные интерфейсы' })).toBeVisible();
    await expect(section.getByRole('heading', { name: 'Выше в поиске' })).toBeVisible();
    await expect(section.getByRole('heading', { name: 'Видны в ответах ИИ' })).toBeVisible();
    await expect(section.getByRole('heading', { name: 'Аудит без прикрас' })).toBeVisible();
    await expect(section.locator('.sd')).toHaveCount(7);
  });

  test('cases: six portfolio cards with mock previews and live links', async ({ page }) => {
    const section = page.locator('#cases');
    await expect(section.getByRole('heading', { name: 'Наши работы' })).toBeVisible();
    await expect(section.locator('[data-case]')).toHaveCount(6);
    for (const name of ['REEMAX', 'RestApp', 'Nomad Flowers', 'AZV Motors', 'Save Tuba', 'Tazala']) {
      await expect(section.getByRole('heading', { name, exact: true })).toBeVisible();
    }
    const visit = section.getByRole('link', { name: /Открыть сайт/ });
    await expect(visit).toHaveCount(3);
    await expect(visit.nth(0)).toHaveAttribute('href', 'https://reemax.kz');
    await expect(visit.nth(1)).toHaveAttribute('href', 'https://nomadflowers.kz');
    await expect(visit.nth(2)).toHaveAttribute('href', 'https://savetuba.com');
    for (let i = 0; i < 3; i++) await expect(visit.nth(i)).toHaveAttribute('rel', 'noopener');
    // sites render a browser mock-up, apps render phones on orange
    await expect(section.locator('[data-case-kind="site"]')).toHaveCount(3);
    await expect(section.locator('[data-case-kind="app"]')).toHaveCount(3);
  });

  test('process: heading, 6 steps, first active, sticky panel with per-step scenes', async ({ page }) => {
    const section = page.locator('#process');
    await expect(section.getByRole('heading', { name: 'Как мы работаем' })).toBeVisible();
    await expect(section.locator('[data-stage]')).toHaveCount(6);
    await expect(section.locator('[data-stage="0"]')).toHaveClass(/is-active/);
    await expect(section.locator('[data-process-scenes]')).toHaveCount(1);
    await expect(section.getByRole('heading', { name: 'Запуск' })).toBeVisible();
    // the offer: first prototype in two weeks
    await expect(section.getByText(/Первый прототип — уже через 2 недели/)).toBeVisible();
  });

  test('contact: brief card present', async ({ page }) => {
    const section = page.locator('#contact');
    await expect(section.getByRole('heading', { name: 'Готовы начать?' })).toBeVisible();
    await expect(section.locator('[data-brief]')).toBeVisible();
  });

  test('footer: phone as headline, email, socials', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(footer.getByRole('link', { name: '+7 777 726 26 20' })).toBeVisible();
    await expect(footer.getByText('bmstudio@bmstudio.kz')).toBeVisible();
    for (const s of ['telegram', 'whatsapp', 'instagram']) {
      await expect(footer.getByRole('link', { name: s })).toBeVisible();
    }
  });
});

test.describe('Mobile menu', () => {
  test('hamburger toggles nav + CTA', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), 'mobile-only nav');
    await page.goto('/');
    const toggle = page.locator('[data-menu-toggle]');
    const menu = page.locator('[data-menu]');
    await expect(toggle).toBeVisible();
    await expect(menu).toBeHidden();

    await toggle.click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Услуги' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Работы' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Обсудить проект' })).toBeVisible();

    // selecting a link closes the menu
    await menu.getByRole('link', { name: 'Работы' }).click();
    await expect(menu).toBeHidden();
  });

  test('menu button is the only section nav on desktop too', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'desktop-only check');
    await page.goto('/');
    await expect(page.locator('[data-menu-toggle]')).toBeVisible();
    // the bar itself carries no section links
    await expect(page.locator('header > div:not([data-menu]) a[href="#services"]')).toHaveCount(0);
  });

  test('header CTA pill hidden on phones (pill must not beat `hidden`)', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), 'mobile-only check');
    await page.goto('/');
    await expect(page.locator('header .header-cta')).toBeHidden();
  });

  test('header turns dark over the process section', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('[data-header]');
    await expect(header).not.toHaveClass(/is-dark/);
    await page.locator('#process').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 40));
    await expect(header).toHaveClass(/is-dark/);
  });
});

test.describe('i18n', () => {
  test('english page', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#contact').getByRole('heading', { name: 'Ready to start?' })).toBeVisible();
    await expect(page.locator('#process').getByRole('heading', { name: 'How we work' })).toBeVisible();
  });

  test('kazakh page', async ({ page }) => {
    await page.goto('/kk/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
    await expect(page.locator('#contact').getByRole('heading', { name: 'Бастауға дайынсыз ба?' })).toBeVisible();
  });
});
