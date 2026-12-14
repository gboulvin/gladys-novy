// -----------------------------------------------------------------------------
// Dashboard widget: live state and shortcuts of the hood. The content is
// declarative (the core renders it); button `params` are declared here and
// sent back as-is.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { featureIds, setLight, setSpeed, startTimer, getState } from './devices/hood.js';

const logger = createLogger({ name: 'widgets' });

export const HOOD_STATUS_WIDGET = 'hood_status';

const ACTIONS = { LIGHT: 'toggle_light', OFF: 'hood_off', BOOST: 'hood_boost', TIMER: 'timer' };

const toast = (en, fr, de, es) => ({ en, fr, de, es });

export const WIDGETS = {
  [HOOD_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${HOOD_STATUS_WIDGET}`);
      const f = featureIds(gladys);
      const configured = Boolean(config.bridge_url);
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: { en: 'Fan speed', fr: 'Vitesse', de: 'Lüfterstufe', es: 'Velocidad' },
            icon: 'wind',
            device_feature: f.speed,
          },
          {
            type: 'value',
            label: { en: 'Light', fr: 'Éclairage', de: 'Licht', es: 'Luz' },
            icon: 'sun',
            device_feature: f.light,
          },
          {
            type: 'status',
            items: [
              {
                label: { en: 'RF bridge', fr: 'Pont RF', de: 'RF-Bridge', es: 'Puente RF' },
                icon: 'wifi',
                value: configured
                  ? { en: 'Configured', fr: 'Configuré', de: 'Konfiguriert', es: 'Configurado' }
                  : {
                      en: 'Not configured',
                      fr: 'Non configuré',
                      de: 'Nicht konfiguriert',
                      es: 'Sin configurar',
                    },
                color: configured ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Toggle light', fr: 'Éclairage', de: 'Licht umschalten', es: 'Luz' },
            icon: 'sun',
            style: 'secondary',
            action: { key: ACTIONS.LIGHT },
          },
          {
            type: 'button',
            label: {
              en: 'Boost (speed 4)',
              fr: 'Turbo (vitesse 4)',
              de: 'Boost (Stufe 4)',
              es: 'Turbo (vel. 4)',
            },
            icon: 'wind',
            style: 'secondary',
            action: { key: ACTIONS.BOOST },
          },
          {
            type: 'button',
            label: { en: 'Timer', fr: 'Minuterie', de: 'Timer', es: 'Temporizador' },
            icon: 'clock',
            style: 'secondary',
            action: { key: ACTIONS.TIMER },
          },
          {
            type: 'button',
            label: { en: 'Turn off', fr: 'Éteindre', de: 'Ausschalten', es: 'Apagar' },
            icon: 'power',
            style: 'secondary',
            action: { key: ACTIONS.OFF },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${HOOD_STATUS_WIDGET}.${actionKey}`);
      switch (actionKey) {
        case ACTIONS.LIGHT: {
          const on = await setLight(gladys, config, getState().light === 0);
          return on
            ? toast('Light on.', 'Éclairage allumé.', 'Licht an.', 'Luz encendida.')
            : toast('Light off.', 'Éclairage éteint.', 'Licht aus.', 'Luz apagada.');
        }
        case ACTIONS.BOOST:
          await setSpeed(gladys, config, 4);
          return toast('Speed 4.', 'Vitesse 4.', 'Stufe 4.', 'Velocidad 4.');
        case ACTIONS.OFF:
          await setSpeed(gladys, config, 0);
          return toast('Hood off.', 'Hotte éteinte.', 'Haube aus.', 'Campana apagada.');
        case ACTIONS.TIMER:
          await startTimer(gladys, config);
          return toast(
            'Timer sent.',
            'Minuterie envoyée.',
            'Timer gesendet.',
            'Temporizador enviado.',
          );
        default:
          throw new Error(`Unknown widget action: ${actionKey}`);
      }
    },
  },
};

/** Ask the core to re-pull every widget now (the config changed). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
