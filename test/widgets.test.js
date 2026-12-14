import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { resetState } from '../src/devices/hood.js';
import { HOOD_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ bridge_url: 'http://bridge.local' });
const widget = WIDGETS[HOOD_STATUS_WIDGET];
const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

let sent;
beforeEach(() => {
  resetState();
  sent = [];
  globalThis.fetch = async (url, init) => {
    sent.push(JSON.parse(init.body).command);
    return { ok: true, status: 200 };
  };
});

test('the content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  assert.deepEqual(validateWidgetContent(await getContent(normalizeConfig())), []);
});

test('the live tiles reference published features', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) {
    assert.ok(ids.has(tile.device_feature));
  }
});

test('every button action is handled and answers a short toast', async () => {
  const buttons = (await getContent()).components.filter((c) => c.type === 'button');
  for (const { action } of buttons) {
    const message = await widget.action(gladys, { actionKey: action.key, params: {}, config });
    for (const lang of ['en', 'fr', 'de', 'es']) {
      assert.ok(message[lang] && message[lang].length <= 200);
    }
  }
  assert.deepEqual(sent, ['light', 'speed_4', 'timer', 'speed_0']);
});

test('an unknown widget action fails', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
