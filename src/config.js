// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest defaults.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // Base URL of the local RF bridge that transmits the Novy 433 MHz commands.
  // Empty = not configured yet: commands fail with a clear message.
  bridge_url: '',
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    bridge_url: String(raw.bridge_url ?? DEFAULT_CONFIG.bridge_url)
      .trim()
      .replace(/\/+$/, ''),
  };
}
