import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const datasetStats = JSON.parse(
  fs.readFileSync(new URL('../src/data/datasetStats.json', import.meta.url), 'utf8')
);
const modelMetrics = JSON.parse(
  fs.readFileSync(new URL('../src/data/modelMetrics.json', import.meta.url), 'utf8')
);
const csvLines = fs
  .readFileSync(new URL('../data/water_potability.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1);

test('class counts and CSV row count match totalSamples', () => {
  const { notPotable, potable } = datasetStats.classCounts;
  assert.equal(notPotable + potable, datasetStats.totalSamples);
  assert.equal(csvLines.length, datasetStats.totalSamples);
});

test('missing feature counts and rowsWithMissing match source CSV', () => {
  const missingSum = Object.values(datasetStats.missingCounts).reduce(
    (sum, n) => sum + n,
    0
  );
  assert.equal(missingSum, 1434);

  let observedRowsWithMissing = 0;
  for (const line of csvLines) {
    if (line.split(',').some((cell) => cell === '')) {
      observedRowsWithMissing += 1;
    }
  }
  assert.equal(datasetStats.rowsWithMissing, observedRowsWithMissing);
  assert.equal(datasetStats.rowsWithMissing, 1265);
});

test('confusion matrix counts sum to testSamples and match stored metrics', () => {
  for (const [modelName, metrics] of Object.entries(modelMetrics.metrics)) {
    const [[tn, fp], [fn, tp]] = metrics.cm;
    const total = tn + fp + fn + tp;
    assert.equal(total, datasetStats.testSamples, `${modelName} CM sum`);

    const acc = (tp + tn) / total;
    const prec = tp / (tp + fp);
    const rec = tp / (tp + fn);
    const f1 = (2 * prec * rec) / (prec + rec);

    assert.ok(Math.abs(acc - metrics.acc) < 1e-12, `${modelName} accuracy`);
    assert.ok(Math.abs(prec - metrics.prec) < 1e-12, `${modelName} precision`);
    assert.ok(Math.abs(rec - metrics.rec) < 1e-12, `${modelName} recall`);
    assert.ok(Math.abs(f1 - metrics.f1) < 1e-12, `${modelName} f1`);
  }
});

test('histograms match feature list, bin geometry, and total sample counts', () => {
  for (const feature of datasetStats.features) {
    const hist = datasetStats.histograms[feature];
    assert.ok(hist, `Missing histogram for ${feature}`);
    assert.equal(hist.edges.length, 21);
    assert.equal(hist.h0.length, 20);
    assert.equal(hist.h1.length, 20);

    const nonMissingCount =
      hist.h0.reduce((a, b) => a + b, 0) + hist.h1.reduce((a, b) => a + b, 0);
    assert.equal(
      nonMissingCount + datasetStats.missingCounts[feature],
      datasetStats.totalSamples,
      `${feature} histogram + missing count`
    );
  }
});

test('correlation matrix is 10x10, bounded in [-1, 1], and matches labels', () => {
  assert.deepEqual(datasetStats.correlationLabels, [
    ...datasetStats.features,
    'Potability',
  ]);
  assert.equal(datasetStats.correlationMatrix.length, 10);

  datasetStats.correlationMatrix.forEach((row, rIdx) => {
    assert.equal(row.length, 10);
    assert.equal(row[rIdx], 1);
    row.forEach((val) => {
      assert.ok(Number.isFinite(val) && val >= -1 && val <= 1);
    });
  });
});

test('feature importance keys match feature order and omit Logistic Regression', () => {
  assert.deepEqual(
    Object.keys(modelMetrics.featureImportance.randomForest),
    datasetStats.features
  );
  assert.deepEqual(
    Object.keys(modelMetrics.featureImportance.decisionTree),
    datasetStats.features
  );
  assert.equal(modelMetrics.featureImportance.logisticRegression, undefined);
});
