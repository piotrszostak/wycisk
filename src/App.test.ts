import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import App from './App.svelte';

test('ekran startowy pokazuje nazwę aplikacji', () => {
  expect(render(App).body).toContain('wycisk');
});
