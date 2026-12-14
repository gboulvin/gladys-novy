// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions`. Scene TRIGGERS are
// fired by the device (src/devices/hood.js). A scene action never fires a
// scene event itself (a scene bound to it would loop); throwing fails this
// action only.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { setLight, setSpeed, startTimer } from './devices/hood.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async set_speed(gladys, { fields, config }) {
    logger.info(`Scene action set_speed <- ${fields.speed}`);
    const speed = await setSpeed(gladys, config, fields.speed);
    return { speed };
  },

  async set_light(gladys, { fields, config }) {
    logger.info(`Scene action set_light <- ${fields.state}`);
    const light = await setLight(gladys, config, fields.state === 'on');
    return { light_on: light === 1 };
  },

  async start_timer(gladys, { config }) {
    logger.info('Scene action start_timer');
    await startTimer(gladys, config);
    return { sent: true };
  },
};
