// -----------------------------------------------------------------------------
// Device type: Novy cooker hood, driven by RF commands.
//
// RF is one-way: the hood never reports its state, so the states published
// here are the ones we last ASSUMED (`has_feedback: false`). The light has a
// toggle button only: we remember the assumed state and send the toggle when
// the requested one differs.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
} from '@gladysassistant/integration-sdk';
import { COMMANDS, sendCommand } from '../bridge.js';

const DEVICE_TYPE = 'hood';
const logger = createLogger({ name: DEVICE_TYPE });

// Stable id of the (single) hood: never change it, Gladys keys history and
// scenes on it.
const PLATFORM_DEVICE_ID = 'novy-hood';

const FEATURE = { LIGHT: 'light', SPEED: 'speed', TIMER: 'timer' };

export const MAX_SPEED = 4;
export const SPEED_CHANGED_TRIGGER = 'speed_changed';
export const TIMER_STARTED_TRIGGER = 'timer_started';

// Assumed state, in memory.
const state = { light: 0, speed: 0 };

export function getState() {
  return { ...state };
}

export function resetState() {
  state.light = 0;
  state.speed = 0;
}

const ids = (gladys) => gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);

export function featureIds(gladys) {
  const { feature } = ids(gladys);
  return {
    light: feature(FEATURE.LIGHT),
    speed: feature(FEATURE.SPEED),
    timer: feature(FEATURE.TIMER),
  };
}

// --- Operations shared by the device, the scene actions and the widget -------
// They do NOT fire scene events: a scene action must never trigger a scene.

export async function setLight(gladys, config, on) {
  const wanted = on ? 1 : 0;
  if (state.light !== wanted) {
    await sendCommand(config, COMMANDS.LIGHT);
    state.light = wanted;
  }
  await gladys.publishState(featureIds(gladys).light, state.light);
  return state.light;
}

export async function setSpeed(gladys, config, value) {
  const speed = Math.round(Number(value));
  if (!Number.isFinite(speed) || speed < 0 || speed > MAX_SPEED) {
    throw new Error(`Speed must be between 0 and ${MAX_SPEED}`);
  }
  await sendCommand(config, COMMANDS[`SPEED_${speed}`]);
  state.speed = speed;
  await gladys.publishState(featureIds(gladys).speed, speed);
  return speed;
}

export async function startTimer(gladys, config) {
  await sendCommand(config, COMMANDS.TIMER);
}

export const hood = {
  key: DEVICE_TYPE,
  sceneTriggers: [SPEED_CHANGED_TRIGGER, TIMER_STARTED_TRIGGER],

  deviceExternalId(gladys) {
    return ids(gladys).device;
  },

  buildDevice(gladys) {
    const f = featureIds(gladys);
    return {
      name: 'Novy cooker hood',
      external_id: ids(gladys).device,
      features: [
        {
          name: 'Light',
          external_id: f.light,
          category: DEVICE_FEATURE_CATEGORIES.LIGHT,
          type: DEVICE_FEATURE_TYPES.LIGHT.BINARY,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Fan speed',
          external_id: f.speed,
          category: DEVICE_FEATURE_CATEGORIES.FAN,
          type: DEVICE_FEATURE_TYPES.FAN.SPEED,
          min: 0,
          max: MAX_SPEED,
          read_only: false,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Timer',
          external_id: f.timer,
          category: DEVICE_FEATURE_CATEGORIES.BUTTON,
          type: DEVICE_FEATURE_TYPES.BUTTON.CLICK,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  async onSetValue(gladys, { feature, value, config }) {
    const f = featureIds(gladys);
    if (feature.external_id === f.light) {
      await setLight(gladys, config, value === 1);
    } else if (feature.external_id === f.speed) {
      const speed = await setSpeed(gladys, config, value);
      // A user command from Gladys' UI is an event worth a scene.
      await gladys.publishSceneEvent(SPEED_CHANGED_TRIGGER, { device: ids(gladys).device, speed });
    } else if (feature.external_id === f.timer) {
      await startTimer(gladys, config);
      await gladys.publishSceneEvent(TIMER_STARTED_TRIGGER, { device: ids(gladys).device });
    } else {
      logger.warn(`Unknown feature: ${feature.external_id}`);
    }
  },
};
