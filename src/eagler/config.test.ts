import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EAGLER_ASSETS_URL,
  computeLaunchProgress,
  createEaglercraftOpts,
  shouldAutostart,
} from './config';

test('createEaglercraftOpts returns default container, worldsDB, and assetsURI', () => {
  const opts = createEaglercraftOpts();
  assert.equal(opts.container, 'game_frame');
  assert.equal(opts.worldsDB, 'worlds');
  assert.equal(opts.assetsURI, EAGLER_ASSETS_URL);
});

test('createEaglercraftOpts preserves overrides', () => {
  const opts = createEaglercraftOpts({ showBootMenuOnLaunch: true });
  assert.equal(opts.showBootMenuOnLaunch, true);
  assert.equal(opts.container, 'game_frame');
});

test('shouldAutostart detects autostart=1 query param', () => {
  assert.equal(shouldAutostart('?autostart=1'), true);
  assert.equal(shouldAutostart('?foo=bar&autostart=1'), true);
  assert.equal(shouldAutostart('?autostart=0'), false);
  assert.equal(shouldAutostart(''), false);
});

test('computeLaunchProgress calculates percentage and remaining seconds', () => {
  assert.deepEqual(computeLaunchProgress(0, 3000), {
    percent: 0,
    remainingSeconds: 3,
    ready: false,
  });
  assert.deepEqual(computeLaunchProgress(1500, 3000), {
    percent: 50,
    remainingSeconds: 2,
    ready: false,
  });
  assert.deepEqual(computeLaunchProgress(3000, 3000), {
    percent: 100,
    remainingSeconds: 0,
    ready: true,
  });
});
