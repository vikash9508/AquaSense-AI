/**
 * Form state, parameter metadata, and validation helpers for water quality inputs.
 */

export const PARAMETER_DESCRIPTIONS = Object.freeze({
  ph: 'Measures acidity or alkalinity of the water sample on the pH scale.',
  Hardness: 'Concentration of dissolved calcium and magnesium salts.',
  Solids: 'Total dissolved minerals and inorganic/organic solids.',
  Chloramines: 'Disinfectant concentration formed from chlorine and ammonia.',
  Sulfate: 'Naturally occurring dissolved sulfate mineral level.',
  Conductivity: 'Ability of water to conduct electrical current via dissolved ions.',
  Organic_carbon: 'Total organic carbon present from natural or synthetic sources.',
  Trihalomethanes: 'Chemical disinfection byproducts measured in micrograms per liter.',
  Turbidity: 'Visual cloudiness caused by suspended particles in water.',
});

/**
 * Create an empty input map keyed by feature name (all values '').
 * Empty inputs remain unset until filled by the user or a preset.
 *
 * @param {string[]} features
 * @returns {Record<string, string>}
 */
export function createEmptyInputs(features) {
  const next = {};
  for (const feature of features) {
    next[feature] = '';
  }
  return next;
}

/**
 * Populate the input map from an ordered preset value array.
 *
 * @param {string[]} features
 * @param {number[]} presetValues
 * @returns {Record<string, string>}
 */
export function createPresetInputs(features, presetValues) {
  if (!Array.isArray(presetValues) || presetValues.length !== features.length) {
    throw new Error('Preset vector length does not match feature count.');
  }
  const next = {};
  features.forEach((feature, index) => {
    next[feature] = String(presetValues[index]);
  });
  return next;
}

/**
 * Parse and validate all nine water quality inputs against observed dataset ranges.
 * Explicitly rejects empty strings, whitespace, NaN, Infinity, and out-of-range numbers.
 *
 * @param {Record<string, string | number>} inputs
 * @param {{ features: string[], featureLabels: string[], units: string[], ranges: Record<string, [number, number]> }} datasetStats
 * @returns {{ isValid: boolean, errors: Record<string, string>, featureVector: number[] | null }}
 */
export function validateInputsMap(inputs, datasetStats) {
  const { features, featureLabels, units, ranges } = datasetStats;
  const errors = {};
  const featureVector = [];

  features.forEach((feature, idx) => {
    const label = featureLabels[idx];
    const unit = units[idx];
    const [min, max] = ranges[feature];
    const raw = inputs?.[feature];

    if (raw === null || raw === undefined || String(raw).trim() === '') {
      errors[feature] = `${label} is required. Enter a reading or select a preset.`;
      return;
    }

    const parsed = typeof raw === 'number' ? raw : Number(String(raw).trim());
    if (!Number.isFinite(parsed)) {
      errors[feature] = `${label} must be a valid finite number.`;
      return;
    }

    if (parsed < min || parsed > max) {
      const unitSuffix = unit ? ` ${unit}` : '';
      errors[feature] = `Enter a value within the observed dataset range (${min} to ${max}${unitSuffix}).`;
      return;
    }

    featureVector.push(parsed);
  });

  const isValid = Object.keys(errors).length === 0 && featureVector.length === features.length;
  return {
    isValid,
    errors,
    featureVector: isValid ? featureVector : null,
  };
}
