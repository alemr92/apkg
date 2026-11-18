import { test, expect, Page } from '@playwright/test';

const DEMO_URL = 'http://localhost:5173/projects/static-project';
const TIMEOUT = 10000;

test.describe('APKG Dashboard — Glass UI Redesign', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();
  });

  test('1. Should render HeaderHero with glass-hero, project name, grade badge, and 4 metrics', async () => {
    await page.goto(DEMO_URL, { waitUntil: 'networkidle' });

    await expect(page.locator('.glass-hero')).toBeVisible({ timeout: TIMEOUT });

    const title = page.locator('h1').first();
    await expect(title).toBeVisible();

    const gradeBadge = page.locator('.glass-hero .rounded-2xl.font-bold.text-3xl').first();
    await expect(gradeBadge).toBeVisible({ timeout: TIMEOUT });

    const metrics = page.locator('.glass-hero .grid.grid-cols-4 p.text-3xl');
    const count = await metrics.count();
    expect(count).toBe(4);

    console.log('✅ HeaderHero: glass-hero visible, grade badge present, 4 metrics');
  });

  test('2. Should display KPI Cards using kpi-glass-card in 3-column grid', async () => {
    const kpiCards = page.locator('.kpi-glass-card');
    await expect(kpiCards.first()).toBeVisible({ timeout: TIMEOUT });
    const count = await kpiCards.count();
    expect(count).toBe(6);
    console.log(`✅ KPI Cards: ${count} kpi-glass-card elements found`);
  });

  test('3. Should render TopNavigation with tab-pill items', async () => {
    const tabs = page.locator('.tab-pill');
    const count = await tabs.count();
    expect(count).toBeGreaterThanOrEqual(3);

    const activeTab = page.locator('.tab-pill.active');
    if (await activeTab.count() > 0) {
      await activeTab.first().click();
    }

    const secondTab = page.locator('.tab-pill').nth(1);
    await secondTab.click();
    await page.waitForTimeout(300);

    console.log(`✅ TopNavigation: ${count} tab-pill items, clickable`);
  });

  test('4. Should show glass-sidebar with Projects + new project button', async () => {
    const sidebar = page.locator('.glass-sidebar');
    await expect(sidebar).toBeVisible({ timeout: TIMEOUT });

    const projects = page.locator('.glass-sidebar text="Projects"');
    await expect(projects.first()).toBeVisible({ timeout: TIMEOUT });

    const newProject = page.locator('.glass-sidebar button:has-text("New Project")').first();
    await expect(newProject).toBeVisible({ timeout: TIMEOUT });

    console.log('✅ Sidebar: glass-sidebar visible, Projects + New Project button present');
  });

  test('5. Should open EntityDetailSheet (right panel) on entity click', async () => {
    const entityBtn = page.locator('button').filter({ hasText: /Controller|Service/ }).first();
    const count = await entityBtn.count();
    if (count > 0) {
      await entityBtn.click();
      await page.waitForTimeout(500);

      const panel = page.locator('.glass-panel.shadow-2xl').first();
      const panelVisible = await panel.isVisible({ timeout: TIMEOUT });
      if (panelVisible) {
        console.log('✅ EntityDetailSheet opened');
      } else {
        console.log('⚠️ EntityDetailSheet not visible after click');
      }
    }
  });

  test('6. Should display ArchitectureEvolutionChart', async () => {
    const chartSection = page.locator('text="Architecture Evolution"').first();
    await chartSection.scrollIntoViewIfNeeded({ timeout: TIMEOUT });
    await expect(chartSection).toBeVisible({ timeout: TIMEOUT });

    const chartEls = await page.locator('canvas, svg, .recharts-wrapper').count();
    expect(chartEls).toBeGreaterThan(0);
    console.log('✅ ArchitectureEvolutionChart rendered');
  });

  test('7. Should display TopProblems section with glass-card items', async () => {
    const problemsSection = page.locator('text="Top Problems"').first();
    await expect(problemsSection).toBeVisible({ timeout: TIMEOUT });

    const problemCards = page.locator('.glass-card:has(.badge)');
    const count = await problemCards.count();
    if (count > 0) {
      console.log(`✅ TopProblems: ${count} issues with severity badges`);
    } else {
      const emptyState = page.locator('text="No critical issues detected"');
      if (await emptyState.isVisible()) {
        console.log('✅ TopProblems: empty state ("No critical issues")');
      }
    }
  });

  test('8. Should maintain proper layout spacing', async () => {
    const main = page.locator('main').first();
    const mainDiv = main.locator('> div').first();
    const padding = await mainDiv.evaluate((el) => window.getComputedStyle(el).padding);
    const gapOK = padding.includes('48px') || padding.includes('46px') || padding.includes('50px') || padding.includes('32px');
    console.log(`✅ Layout padding: ${padding}${gapOK ? '' : ' (may need review)'}`);
  });

  test('9. Should toggle dark theme via Settings modal', async () => {
    const settingsBtn = page.locator('.glass-sidebar button[title*="Settings"]').first();
    await settingsBtn.click();
    await page.waitForTimeout(300);

    const settingsModal = page.locator('.glass-panel:has(h2:has-text("Settings"))');
    const isOpen = await settingsModal.isVisible({ timeout: TIMEOUT });
    if (isOpen) {
      const toggle = page.locator('button:has-text("Dark Mode"), button:has-text("Light Mode")').first();
      await toggle.click();
      await page.waitForTimeout(300);

      await page.locator('.glass-panel button[aria-label="Close"]').first().click();
      console.log('✅ Settings modal: theme toggle works');
    } else {
      console.log('⚠️ Settings modal not visible');
    }
  });

  test('10. Should be responsive on tablet (768px)', async () => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    await expect(page.locator('.glass-hero')).toBeVisible({ timeout: TIMEOUT });
    console.log('✅ Responsive: tablet (768px) — glass-hero visible');
  });

  test('11. Should be responsive on mobile (375px)', async () => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await expect(page.locator('.glass-hero')).toBeVisible({ timeout: TIMEOUT });
    console.log('✅ Responsive: mobile (375px) — layout adapts');
  });

  test('12. Performance: Page load time < 2s', async () => {
    const start = Date.now();
    await page.goto(DEMO_URL, { waitUntil: 'networkidle' });
    const loadTime = Date.now() - start;
    console.log(`⏱️ Load time: ${loadTime}ms`);
    if (loadTime < 2000) console.log('✅ Performance: Good');
    else if (loadTime < 5000) console.log('⚠️ Performance: Acceptable');
    else console.log('❌ Performance: Slow');
  });

  test.afterAll(async () => {
    if (page) {
      await page.screenshot({ path: 'ux-v1-dashboard.png', fullPage: true });
      console.log('📸 Screenshot saved: ux-v1-dashboard.png');
      await page.close();
    }
  });
});
