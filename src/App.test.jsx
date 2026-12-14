// @vitest-environment jsdom
import React from 'react';
import ReactDOM from 'react-dom';
import { act, Simulate } from 'react-dom/test-utils';
import { expect, it, vi } from 'vitest';

it('ranks remaining heroes using available opponent and metagame data', async () => {
  const roster = [
    { id: 3, name: 'bane', localized_name: 'Bane', pro_pick: 50, pro_ban: 50, '5_pick': 100, '5_win': 60 },
    { id: 1, name: 'antimage', localized_name: 'Anti-Mage', pro_pick: 20, pro_ban: 10, '5_pick': 100, '5_win': 50 },
    { id: 123, name: 'hoodwink', localized_name: 'Hoodwink', '5_pick': 0, '5_win': 0 },
    { id: 2, name: 'axe', localized_name: 'Axe', pro_pick: 5, pro_ban: 5, '5_pick': 100, '5_win': 40 },
    { id: 5, name: 'crystal_maiden', localized_name: 'Crystal Maiden', pro_pick: 10, pro_ban: 30, '5_pick': 100, '5_win': 55 },
  ].map(hero => ({ ...hero, name: `npc_dota_hero_${hero.name}` }));
  let finishMatchups;
  const pendingMatchups = new Promise(resolve => { finishMatchups = resolve; });
  vi.stubGlobal('fetch', async url => {
    const path = new URL(url).pathname;
    if (path === '/api/heroStats') return { ok: true, json: async () => roster };
    if (path === '/api/heroes/1/matchups') return pendingMatchups;
    throw new Error(`Unexpected API call: ${url}`);
  });

  const root = document.createElement('div');
  root.id = 'root';
  document.body.append(root);
  const selectHero = async (slot, hero) => {
    const input = root.querySelector(`input[aria-label="${slot}"]`);
    await act(async () => {
      input.focus();
      Simulate.keyDown(input, { key: 'ArrowDown' });
    });
    const option = [...root.querySelectorAll('[role="option"]')]
      .find(node => node.textContent === hero);
    await act(async () => Simulate.click(option));
  };
  const rows = () => [...root.querySelectorAll('.left li button')];

  try {
    const { default: App } = await import('./App');
    await act(async () => { ReactDOM.render(<App />, root); });
    expect(root.querySelector('h1').textContent).toBe('Dota 2 Draft Strategy Tool');
    expect(root.querySelectorAll('input[role="combobox"]')).toHaveLength(10);

    await selectHero('Opponent 1', 'Anti-Mage');
    await selectHero('Ally 1', 'Crystal Maiden');
    expect(root.querySelector('[role="status"]').textContent).toContain('Loading opponent matchups');
    expect(rows()[0].textContent).toMatch(/^Bane/);

    await act(async () => {
      finishMatchups({ ok: true, json: async () => [
        { hero_id: 3, games_played: 20, wins: 16 },
        { hero_id: 123, games_played: 9, wins: 0 },
        { hero_id: 2, games_played: 20, wins: 2 },
      ] });
    });
    expect(rows().map(row => row.firstElementChild.nextElementSibling.textContent)).toEqual(['Axe', 'Bane']);
    await act(async () => Simulate.click(rows()[0]));
    const breakdown = document.querySelector('[role="dialog"]');
    expect(breakdown.textContent).toContain('Win rate against Anti-Mage: 90.0%');
    expect(breakdown.textContent).toContain('Legend–Immortal ranked win rate: 40.0%');
    await act(async () => Simulate.keyDown(breakdown, { key: 'Escape', code: 'Escape', keyCode: 27 }));

    await act(async () => {
      const input = root.querySelector('input[aria-label="Opponent 1"]');
      input.focus();
      Simulate.keyDown(input, { key: 'Backspace' });
    });
    expect(rows()[0].textContent).toMatch(/^Bane/);
    expect(root.querySelector('.left ul').textContent).toContain('Anti-Mage');
  } finally {
    ReactDOM.unmountComponentAtNode(root);
    root.remove();
    vi.unstubAllGlobals();
  }
});
