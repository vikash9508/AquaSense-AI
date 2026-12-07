/**
 * Browser-side inference utilities reusing the serialized scikit-learn
 * Random Forest and Logistic Regression parameters extracted from the legacy dashboard.
 */

export const EXPECTED_FEATURE_ORDER = Object.freeze([
  'ph',
  'Hardness',
  'Solids',
  'Chloramines',
  'Sulfate',
  'Conductivity',
  'Organic_carbon',
  'Trihalomethanes',
  'Turbidity',
]);

/**
 * Classification threshold applied to potable-class probability.
 * Matches legacy dashboard behavior: probability >= 0.5 => Predicted Potable.
 */
export const POTABILITY_THRESHOLD = 0.5;

/**
 * Validate that a feature vector matches the expected length and contains only finite numbers.
 * Never coerces null, undefined, empty strings, or non-finite values to zero.
 *
 * @param {number[]} features
 * @param {readonly string[]} [expectedOrder=EXPECTED_FEATURE_ORDER]
 * @returns {number[]}
 */
export function validateFeatureVector(
  features,
  expectedOrder = EXPECTED_FEATURE_ORDER
) {
  if (!Array.isArray(features)) {
    throw new TypeError('Feature vector must be an array.');
  }
  if (features.length !== expectedOrder.length) {
    throw new RangeError(
      `Expected ${expectedOrder.length} features (${expectedOrder.join(', ')}), received ${features.length}.`
    );
  }

  for (let i = 0; i < features.length; i += 1) {
    const value = features[i];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new TypeError(
        `Invalid value for feature "${expectedOrder[i]}" at index ${i}: expected a finite number.`
      );
    }
  }

  return features;
}

/**
 * Verify a serialized model's featureOrder matches the expected training order.
 *
 * @param {readonly string[] | undefined} modelFeatureOrder
 * @param {string} modelName
 */
export function assertModelFeatureOrder(modelFeatureOrder, modelName) {
  if (!Array.isArray(modelFeatureOrder)) {
    throw new Error(`${modelName} is missing featureOrder metadata.`);
  }
  if (modelFeatureOrder.length !== EXPECTED_FEATURE_ORDER.length) {
    throw new Error(
      `${modelName} featureOrder length (${modelFeatureOrder.length}) does not match expected (${EXPECTED_FEATURE_ORDER.length}).`
    );
  }
  for (let i = 0; i < EXPECTED_FEATURE_ORDER.length; i += 1) {
    if (modelFeatureOrder[i] !== EXPECTED_FEATURE_ORDER[i]) {
      throw new Error(
        `${modelName} featureOrder mismatch at index ${i}: expected "${EXPECTED_FEATURE_ORDER[i]}", got "${modelFeatureOrder[i]}".`
      );
    }
  }
}

/**
 * Ensure probability is finite and clamped within [0, 1].
 *
 * @param {number} probability
 * @returns {number}
 */
export function clampProbability(probability) {
  if (typeof probability !== 'number' || !Number.isFinite(probability)) {
    throw new RangeError('Computed probability is not a finite number.');
  }
  if (probability <= 0) return 0;
  if (probability >= 1) return 1;
  return probability;
}

/**
 * Classify a potable-class probability using the 0.5 threshold.
 *
 * @param {number} probability
 * @param {number} [threshold=POTABILITY_THRESHOLD]
 * @returns {{ isPotable: boolean, label: 'Predicted Potable' | 'Predicted Non-potable', threshold: number }}
 */
export function classifyPotability(
  probability,
  threshold = POTABILITY_THRESHOLD
) {
  const safeProbability = clampProbability(probability);
  const isPotable = safeProbability >= threshold;
  return {
    isPotable,
    label: isPotable ? 'Predicted Potable' : 'Predicted Non-potable',
    threshold,
  };
}

/**
 * Predict potability probability using the serialized Random Forest trees.
 * Random Forest receives raw unscaled feature values matching the original pipeline.
 *
 * @param {number[]} features - Ordered 9-element feature vector matching EXPECTED_FEATURE_ORDER.
 * @param {{ featureOrder?: string[], trees: Array<Array<number[]>> } | Array<Array<number[]>>} rfModelOrTrees
 * @returns {number} Estimated potable-class probability in [0, 1].
 */
export function predictRandomForest(features, rfModelOrTrees) {
  validateFeatureVector(features);

  const trees = Array.isArray(rfModelOrTrees)
    ? rfModelOrTrees
    : rfModelOrTrees?.trees;

  if (!Array.isArray(rfModelOrTrees) && rfModelOrTrees?.featureOrder) {
    assertModelFeatureOrder(rfModelOrTrees.featureOrder, 'Random Forest');
  }

  if (!Array.isArray(trees) || trees.length === 0) {
    throw new Error('Random Forest model contains no decision trees.');
  }

  let sum = 0;
  for (const tree of trees) {
    let nodeIdx = 0;
    while (tree[nodeIdx][0] >= 0) {
      const [featureIdx, threshold, leftChild, rightChild] = tree[nodeIdx];
      nodeIdx = features[featureIdx] <= threshold ? leftChild : rightChild;
    }
    sum += tree[nodeIdx][4];
  }

  return clampProbability(sum / trees.length);
}

/**
 * Predict potability probability using the standardized Logistic Regression coefficients.
 * Applies StandardScaler standardization ((x - mean) / scale) before sigmoid evaluation.
 *
 * @param {number[]} features - Ordered 9-element feature vector matching EXPECTED_FEATURE_ORDER.
 * @param {{ featureOrder?: string[], mean: number[], scale: number[], coef: number[], intercept: number }} lrModel
 * @returns {number} Estimated potable-class probability in [0, 1].
 */
export function predictLogisticRegression(features, lrModel) {
  validateFeatureVector(features);

  if (!lrModel || typeof lrModel !== 'object') {
    throw new Error('Logistic Regression model parameters are missing.');
  }
  if (lrModel.featureOrder) {
    assertModelFeatureOrder(lrModel.featureOrder, 'Logistic Regression');
  }

  const { mean, scale, coef, intercept } = lrModel;
  const len = EXPECTED_FEATURE_ORDER.length;
  if (
    !Array.isArray(mean) ||
    !Array.isArray(scale) ||
    !Array.isArray(coef) ||
    mean.length !== len ||
    scale.length !== len ||
    coef.length !== len ||
    typeof intercept !== 'number' ||
    !Number.isFinite(intercept)
  ) {
    throw new Error('Logistic Regression model parameters are malformed.');
  }

  let z = intercept;
  for (let i = 0; i < len; i += 1) {
    if (!Number.isFinite(scale[i]) || scale[i] === 0) {
      throw new Error(`Invalid StandardScaler scale at feature index ${i}.`);
    }
    z += ((features[i] - mean[i]) / scale[i]) * coef[i];
  }

  const probability = 1 / (1 + Math.exp(-z));
  return clampProbability(probability);
}

/**
 * Run both Random Forest (primary) and Logistic Regression (comparison) models
 * without combining probabilities into an invented ensemble score.
 *
 * @param {number[]} features
 * @param {{ rfModel: object, lrModel: object }} models
 */
export function runWaterQualityInference(features, { rfModel, lrModel }) {
  const validFeatures = validateFeatureVector(features);

  const rfProbability = predictRandomForest(validFeatures, rfModel);
  const lrProbability = predictLogisticRegression(validFeatures, lrModel);

  const rfClassification = classifyPotability(rfProbability);
  const lrClassification = classifyPotability(lrProbability);

  return {
    threshold: POTABILITY_THRESHOLD,
    modelsAgree: rfClassification.isPotable === lrClassification.isPotable,
    randomForest: {
      probability: rfProbability,
      ...rfClassification,
    },
    logisticRegression: {
      probability: lrProbability,
      ...lrClassification,
    },
  };
}
