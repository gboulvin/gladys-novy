import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { hood, featureIds, getState, resetState } from '../src/devices/hood.js';
import { testBridge } from '../src/bridge.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ bridge_url: 'http://bridge.local' });

// Record the calls instead of touching the network.
let calls;
let status;
beforeEach(() => {
  resetState();
  calls = [];
  status = 200;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), body: init.body ? JSON.parse(init.body) : undefined });
    return { ok: status < 400, status };
  };
});

const commandsSent = () => calls.map((c) => c.body.command);

test('Gladys accepts the discovery payload, features carry all columns', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
  for (const feature of devices.flatMap((d) => d.features)) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
    }
    assert.ok(feature.min <= feature.max);
  }
});

test('the hood is found from its external id', () => {
  const gladys = createFakeGladys();
  const device = { external_id: hood.deviceExternalId(gladys) };
  assert.equal(findBlueprintByDevice(gladys, device), hood);
});

test('the speed command is sent to the bridge and the state published', async () => {
  const gladys = createFakeGladys();
  const f = featureIds(gladys);
  await hood.onSetValue(gladys, { feature: { external_id: f.speed }, value: 3, config });
  assert.deepEqual(commandsSent(), ['speed_3']);
  assert.equal(calls[0].url, 'http://bridge.local/command');
  assert.deepEqual(gladys.fake.states.at(-1), { ...gladys.fake.states.at(-1), state: 3 });
  assert.equal(getState().speed, 3);
  assert.equal(gladys.fake.sceneEvents[0].key, 'speed_changed');
  assert.equal(gladys.fake.sceneEvents[0].data.speed, 3);
});

test('an out-of-range speed is refused without any RF command', async () => {
  const gladys = createFakeGladys();
  const f = featureIds(gladys);
  await assert.rejects(
    hood.onSetValue(gladys, { feature: { external_id: f.speed }, value: 9, config }),
    /Speed must be/,
  );
  assert.equal(calls.length, 0);
});

test('the light toggle is only sent when the assumed state differs', async () => {
  const gladys = createFakeGladys();
  const f = featureIds(gladys);
  const set = (value) =>
    hood.onSetValue(gladys, { feature: { external_id: f.light }, value, config });
  await set(1);
  await set(1);
  await set(0);
  assert.deepEqual(commandsSent(), ['light', 'light']);
});

test('the timer feature sends the timer command and fires its trigger', async () => {
  const gladys = createFakeGladys();
  const f = featureIds(gladys);
  await hood.onSetValue(gladys, { feature: { external_id: f.timer }, value: 1, config });
  assert.deepEqual(commandsSent(), ['timer']);
  assert.equal(gladys.fake.sceneEvents[0].key, 'timer_started');
});

test('commands fail clearly without a bridge, with a bad URL or a bridge error', async () => {
  const gladys = createFakeGladys();
  const feature = { external_id: featureIds(gladys).timer };
  await assert.rejects(
    hood.onSetValue(gladys, { feature, value: 1, config: normalizeConfig() }),
    /not configured/,
  );
  await assert.rejects(
    hood.onSetValue(gladys, {
      feature,
      value: 1,
      config: normalizeConfig({ bridge_url: 'ftp://x' }),
    }),
    /http/,
  );
  status = 500;
  await assert.rejects(hood.onSetValue(gladys, { feature, value: 1, config }), /HTTP 500/);
});

test('test_bridge answers in four languages', async () => {
  for (const cfg of [config, normalizeConfig()]) {
    const message = await testBridge(cfg);
    for (const lang of ['en', 'fr', 'de', 'es']) {
      assert.ok(message[lang]);
    }
  }
  globalThis.fetch = async () => {
    throw new Error('down');
  };
  assert.match((await testBridge(config)).en, /does not answer/);
});
