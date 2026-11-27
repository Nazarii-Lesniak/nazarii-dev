import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it } from 'vitest';
import enMessages from '../../../../messages/en.json';
import { TechStackSection } from './TechStackSection';

function renderTechStack() {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <TechStackSection />
    </NextIntlClientProvider>,
  );
}

describe('TechStackSection', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders heading without numeric prefix, single-row tablist, and initial frontend panel', () => {
    const { container } = renderTechStack();

    const section = container.querySelector('section#stack');
    expect(section).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: enMessages.stack.sectionTitle }),
    ).toBeTruthy();
    expect(screen.queryByText(/^\d{2}\s*\//)).toBeNull();

    const tablist = screen.getByRole('tablist');
    expect(tablist.className).toContain('flex-nowrap');
    expect(tablist.className).toContain('overflow-x-auto');

    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      enMessages.stack.tabs.frontend,
      enMessages.stack.tabs.backend,
      enMessages.stack.tabs.tools,
    ]);

    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
    expect(tabs[0]?.getAttribute('tabindex')).toBe('0');
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('false');
    expect(tabs[1]?.getAttribute('tabindex')).toBe('-1');
    expect(tabs[2]?.getAttribute('aria-selected')).toBe('false');
    expect(tabs[2]?.getAttribute('tabindex')).toBe('-1');

    const panels = container.querySelectorAll('[role="tabpanel"]');
    expect(panels).toHaveLength(3);
    tabs.forEach((tab, index) => {
      const panel = panels[index];
      expect(panel?.id).toBeTruthy();
      expect(tab.getAttribute('aria-controls')).toBe(panel?.id);
      expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id);
    });
    expect(panels[0]?.hasAttribute('hidden')).toBe(false);
    expect(panels[1]?.hasAttribute('hidden')).toBe(true);
    expect(panels[2]?.hasAttribute('hidden')).toBe(true);

    expect(screen.getByText('TypeScript')).toBeTruthy();
    expect(screen.getByText('Gemini · Codex · Claude')).toBeTruthy();
  });

  it('switches active tab and panel on pointer click', () => {
    const { container } = renderTechStack();
    const [frontendTab, backendTab, toolsTab] = screen.getAllByRole('tab');
    const panels = container.querySelectorAll('[role="tabpanel"]');

    fireEvent.click(backendTab);
    expect(backendTab.getAttribute('aria-selected')).toBe('true');
    expect(frontendTab.getAttribute('aria-selected')).toBe('false');
    expect(panels[1]?.hasAttribute('hidden')).toBe(false);
    expect(panels[0]?.hasAttribute('hidden')).toBe(true);

    fireEvent.click(toolsTab);
    expect(toolsTab.getAttribute('aria-selected')).toBe('true');
    expect(panels[2]?.hasAttribute('hidden')).toBe(false);
    expect(panels[1]?.hasAttribute('hidden')).toBe(true);
  });

  it('supports ArrowRight, ArrowLeft, End, and Home roving focus with immediate activation', () => {
    const { container } = renderTechStack();

    const [frontendTab, backendTab, toolsTab] = screen.getAllByRole('tab');
    const panels = container.querySelectorAll('[role="tabpanel"]');

    frontendTab.focus();
    fireEvent.keyDown(frontendTab, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(backendTab);
    expect(backendTab.getAttribute('aria-selected')).toBe('true');
    expect(frontendTab.getAttribute('aria-selected')).toBe('false');
    expect(panels[1]?.hasAttribute('hidden')).toBe(false);
    expect(panels[0]?.hasAttribute('hidden')).toBe(true);

    fireEvent.keyDown(backendTab, { key: 'End' });
    expect(document.activeElement).toBe(toolsTab);
    expect(toolsTab.getAttribute('aria-selected')).toBe('true');
    expect(panels[2]?.hasAttribute('hidden')).toBe(false);

    fireEvent.keyDown(toolsTab, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(frontendTab);
    expect(frontendTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(frontendTab, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(toolsTab);
    expect(toolsTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(toolsTab, { key: 'Home' });
    expect(document.activeElement).toBe(frontendTab);
    expect(frontendTab.getAttribute('aria-selected')).toBe('true');
  });
});
