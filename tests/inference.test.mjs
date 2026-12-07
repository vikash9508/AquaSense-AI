import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

import {
  assertModelFeatureOrder,
  clampProbability,
  classifyPotability,
  EXPECTED_FEATURE_ORDER,
  POTABILITY_THRESHOLD,
  predictLogisticRegression,
  predictRandomForest,
  runWaterQualityInference,
  validateFeatureVector,
} from '../src/lib/inference.js';
import {
  createEmptyInputs,
  createPresetInputs,
  validateInputsMap,
} from '../src/lib/validation.js';

const datasetStats = JSON.parse(
  fs.readFileSync(new URL('../src/data/datasetStats.json', import.meta.url), 'utf8')
);
const rfModel = JSON.parse(
  fs.readFileSync(new URL('../src/data/randomForestModel.json', import.meta.url), 'utf8')
);
const lrModel = JSON.parse(
  fs.readFileSync(new URL('../src/data/logisticRegressionModel.json', import.meta.url), 'utf8')
);

const TOLERANCE = 1e-5;

function assertApprox(actual, expected, tol = TOLERANCE, label = '') {
  const diff = Math.abs(actual - expected);
  assert.ok(
    diff <= tol,
    `${label} expected ${expected} ± ${tol}, got ${actual} (diff=${diff})`
  );
}

test('feature order matches across datasetStats, RF model, and LR model', () => {
  assert.deepEqual(datasetStats.features, [...EXPECTED_FEATURE_ORDER]);
  assert.deepEqual(rfModel.featureOrder, [...EXPECTED_FEATURE_ORDER]);
  assert.deepEqual(lrModel.featureOrder, [...EXPECTED_FEATURE_ORDER]);
  assert.doesNotThrow(() => assertModelFeatureOrder(rfModel.featureOrder, 'RF'));
  assert.doesNotThrow(() => assertModelFeatureOrder(lrModel.featureOrder, 'LR'));

  const swappedOrder = [...EXPECTED_FEATURE_ORDER].reverse();
  assert.throws(
    () => assertModelFeatureOrder(swappedOrder, 'SwappedModel'),
    /featureOrder mismatch/
  );
  assert.throws(
    () =>
      predictRandomForest(datasetStats.presets.median, {
        featureOrder: swappedOrder,
        trees: rfModel.trees,
      }),
    /featureOrder mismatch/
  );
});

test('preset probabilities match expected values within tolerance', () => {
  const expected = {
    potable: { rf: 0.85233, lr: 0.58402, rfPotable: true, lrPotable: true, agree: true },
    non: { rf: 0.22714, lr: 0.53698, rfPotable: false, lrPotable: true, agree: false },
    median: { rf: 0.41257, lr: 0.498125, rfPotable: false, lrPotable: false, agree: true },
  };

  for (const [presetKey, exp] of Object.entries(expected)) {
    const features = datasetStats.presets[presetKey];
    const output = runWaterQualityInference(features, { rfModel, lrModel });

    assertApprox(output.randomForest.probability, exp.rf, TOLERANCE, `${presetKey} RF`);
    assertApprox(output.logisticRegression.probability, exp.lr, TOLERANCE, `${presetKey} LR`);
    assert.equal(output.randomForest.isPotable, exp.rfPotable);
    assert.equal(output.logisticRegression.isPotable, exp.lrPotable);
    assert.equal(output.modelsAgree, exp.agree);
  }
});

test('permuting feature order alters inference results', () => {
  const original = datasetStats.presets.potable;
  const permuted = [...original].reverse();

  const origRf = predictRandomForest(original, rfModel);
  const permRf = predictRandomForest(permuted, rfModel);
  assert.notEqual(origRf, permRf);
});

test('invalid, missing, NaN, and Infinity inputs are rejected explicitly', () => {
  const validBase = [...datasetStats.presets.median];

  assert.throws(() => validateFeatureVector(null), TypeError);
  assert.throws(() => validateFeatureVector('not-an-array'), TypeError);
  assert.throws(() => validateFeatureVector(validBase.slice(0, 8)), RangeError);

  const invalidValues = ['', '7.0', null, undefined, NaN, Infinity, -Infinity];
  for (const bad of invalidValues) {
    const mutated = [...validBase];
    mutated[0] = bad;
    assert.throws(() => predictRandomForest(mutated, rfModel), TypeError);
    assert.throws(() => predictLogisticRegression(mutated, lrModel), TypeError);
  }
});

test('probabilities remain finite and bounded within [0, 1]', () => {
  assert.equal(clampProbability(-0.2), 0);
  assert.equal(clampProbability(1.5), 1);
  assert.equal(clampProbability(0.5), 0.5);
  assert.throws(() => clampProbability(NaN), RangeError);
  assert.throws(() => clampProbability(Infinity), RangeError);

  // Extreme feature magnitudes should still produce finite probabilities in [0, 1]
  const extremeLow = [-1e9, -1e9, -1e9, -1e9, -1e9, -1e9, -1e9, -1e9, -1e9];
  const extremeHigh = [1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9];

  for (const vec of [extremeLow, extremeHigh]) {
    const rfProb = predictRandomForest(vec, rfModel);
    const lrProb = predictLogisticRegression(vec, lrModel);
    assert.ok(Number.isFinite(rfProb) && rfProb >= 0 && rfProb <= 1);
    assert.ok(Number.isFinite(lrProb) && lrProb >= 0 && lrProb <= 1);
  }
});

test('classification threshold behavior at 0.5 boundary', () => {
  assert.equal(POTABILITY_THRESHOLD, 0.5);
  assert.equal(classifyPotability(0.4999).isPotable, false);
  assert.equal(classifyPotability(0.4999).label, 'Predicted Non-potable');
  assert.equal(classifyPotability(0.5).isPotable, true);
  assert.equal(classifyPotability(0.5).label, 'Predicted Potable');
  assert.equal(classifyPotability(0.5001).isPotable, true);
});

test('form validation rejects empty, reset, non-finite, and out-of-range inputs without substituting zero', () => {
  const emptyInputs = createEmptyInputs(datasetStats.features);
  assert.equal(Object.keys(emptyInputs).length, 9);
  for (const val of Object.values(emptyInputs)) {
    assert.equal(val, '');
  }

  const emptyValidation = validateInputsMap(emptyInputs, datasetStats);
  assert.equal(emptyValidation.isValid, false);
  assert.equal(emptyValidation.featureVector, null);
  assert.equal(Object.keys(emptyValidation.errors).length, 9);

  const presetInputs = createPresetInputs(
    datasetStats.features,
    datasetStats.presets.potable
  );
  const validPreset = validateInputsMap(presetInputs, datasetStats);
  assert.equal(validPreset.isValid, true);
  assert.deepEqual(validPreset.featureVector, datasetStats.presets.potable);

  // Out-of-range and NaN/Infinity strings
  const badInputs = {
    ...presetInputs,
    ph: '15.5',
    Hardness: 'NaN',
    Solids: 'Infinity',
    Turbidity: '   ',
  };
  const badResult = validateInputsMap(badInputs, datasetStats);
  assert.equal(badResult.isValid, false);
  assert.ok(badResult.errors.ph);
  assert.ok(badResult.errors.Hardness);
  assert.ok(badResult.errors.Solids);
  assert.ok(badResult.errors.Turbidity);
  assert.equal(badResult.errors.Sulfate, undefined);
});
