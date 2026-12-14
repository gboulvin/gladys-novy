// -----------------------------------------------------------------------------
// Local RF bridge client.
//
// Novy hoods listen to a 433 MHz remote: Gladys cannot talk RF itself, so the
// integration posts each command to a small bridge on the home network (an
// ESP32 + 433 MHz transmitter, for instance) which replays the Novy RF code.
//
//   POST <bridge_url>/command   { "device": "novy", "command": "<command>" }
//
// Everything stays on the local network. Commands: see COMMANDS below.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'bridge' });

export const COMMANDS = {
  LIGHT: 'light', // the remote only has a light TOGGLE button
  SPEED_0: 'speed_0', // hood off
  SPEED_1: 'speed_1',
  SPEED_2: 'speed_2',
  SPEED_3: 'speed_3',
  SPEED_4: 'speed_4',
  TIMER: 'timer', // delayed switch-off
};

const TIMEOUT_MS = 5000;

/**
 * Send one command to the bridge. Throws with a readable message on failure
 * (the SDK then acks the command as failed). Never logs the bridge URL beyond
 * the command name.
 */
export async function sendCommand(config, command) {
  if (!config.bridge_url) {
    throw new Error('RF bridge URL is not configured');
  }
  let url;
  try {
    url = new URL('command', `${config.bridge_url}/`);
  } catch {
    throw new Error('RF bridge URL is invalid');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('RF bridge URL must start with http:// or https://');
  }
  logger.info(`Sending command ${command}`);
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ device: 'novy', command }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`RF bridge answered HTTP ${response.status}`);
  }
}

const msg = (en, fr, de, es) => ({ en, fr, de, es });

/**
 * Handler of the `test_bridge` manifest action: check that the bridge answers
 * (any HTTP answer proves it is reachable; no RF command is sent).
 */
export async function testBridge(config) {
  if (!config.bridge_url) {
    return msg(
      'Fill in the RF bridge URL first.',
      "Renseignez d'abord l'URL du pont RF.",
      'Trage zuerst die URL der RF-Bridge ein.',
      'Introduce primero la URL del puente RF.',
    );
  }
  try {
    const url = new URL(config.bridge_url);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('bad protocol');
    }
    await fetch(url, { method: 'GET', signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    return msg(
      'The RF bridge does not answer: check the URL and that it is powered.',
      "Le pont RF ne répond pas : vérifiez l'URL et son alimentation.",
      'Die RF-Bridge antwortet nicht: URL und Stromversorgung prüfen.',
      'El puente RF no responde: compruebe la URL y la alimentación.',
    );
  }
  return msg(
    'The RF bridge answers.',
    'Le pont RF répond.',
    'Die RF-Bridge antwortet.',
    'El puente RF responde.',
  );
}
