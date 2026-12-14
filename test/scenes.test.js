import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { resetState } from '../src/devices/hood.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ bridge_url: 'http://bridge.local' });

let sent;
beforeEach(() => {
  resetState();
  sent = [];
  globalThis.fetch = async (url, init) => {
    sent.push(JSON.parse(init.body).command);
    return { ok: true, status: 200 };
  };
});

const outputKeys = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

test('set_speed sends the command and returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.set_speed(gladys, { fields: { speed: '2' }, config });
  assert.deepEqual(outputs, { speed: 2 });
  assert.deepEqual(sent, ['speed_2']);
  assert.deepEqual(Object.keys(outputs), outputKeys('set_speed'));
  assert.equal(gladys.fake.sceneEvents.length, 0, 'a scene action never fires a scene event');
});

test('set_light turns the light on then off', async () => {
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.set_light(gladys, { fields: { state: 'on' }, config }), {
    light_on: true,
  });
  assert.deepEqual(await SCENE_ACTIONS.set_light(gladys, { fields: { state: 'off' }, config }), {
    light_on: false,
  });
  assert.deepEqual(sent, ['light', 'light']);
  assert.deepEqual(outputKeys('set_light'), ['light_on']);
});

test('start_timer sends the timer command', async () => {
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.start_timer(gladys, { fields: {}, config }), { sent: true });
  assert.deepEqual(sent, ['timer']);
});

test('a bridge failure fails the action', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(
    SCENE_ACTIONS.set_speed(gladys, { fields: { speed: '1' }, config: normalizeConfig() }),
    /not configured/,
  );
});

test('trigger data only carries declared keys', async () => {
  const gladys = createFakeGladys();
  const { hood, featureIds } = await import('../src/devices/hood.js');
  await hood.onSetValue(gladys, {
    feature: { external_id: featureIds(gladys).speed },
    value: 1,
    config,
  });
  const trigger = manifest.scene_triggers.find((t) => t.key === 'speed_changed');
  const declared = [...trigger.fields, ...trigger.variables].map((x) => x.key);
  for (const key of Object.keys(gladys.fake.sceneEvents[0].data)) {
    assert.ok(declared.includes(key), `${key} is not declared`);
  }
});
