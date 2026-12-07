# AquaSense AI

**Intelligent Water Quality Analytics** — a static, browser-based machine learning platform for screening water potability from nine physicochemical measurements.

AquaSense AI runs trained scikit-learn models directly in the browser. **No backend server, database, external API key, or GPU is required** to run or deploy the application.

---

## Key Features

- **Real-Time Browser Inference**: Evaluates **Random Forest** (100 serialized decision trees) and **Logistic Regression** (standardized linear classifier) directly in JavaScript (`src/lib/inference.js`) with a `0.5` classification threshold.
- **Interactive 9-Parameter Predictor**: Synchronized sliders and numeric inputs across observed dataset ranges, input validation (never substituting `0` for missing fields), stale-result clearing on edit, dataset sample presets, and an animated probability gauge.
- **Dataset Analysis Dashboard**: Summary KPIs, class-balance donut chart, missing-value analysis (distinguishing `1,434` missing cells from `1,265` incomplete rows), an interactive 9-parameter histogram, and a `10×10` correlation heatmap.
- **Model Performance Benchmarks**: Grouped metric comparison across Random Forest, Decision Tree, and Logistic Regression, interactive `2×2` confusion matrices, sorted tree feature importances, and documented methodology and limitations.
- **Responsive & Accessible Design**: Dark navy and teal scientific interface built with Tailwind CSS, Framer Motion (respecting `prefers-reduced-motion`), and hash-based navigation (`#home`, `#predict`, `#analytics`).

---

## Technology Stack

- **Frontend**: React `18.3.1`, Vite `6.4.6`, JavaScript (ES Modules), Tailwind CSS `3.4.19`
- **Data Visualization & Motion**: Recharts `2.15.4`, Framer Motion `11.18.2`, Lucide React `0.475.0`
- **ML Training & Serialization**: Python, scikit-learn, joblib, pandas, numpy (`requirements.txt`)
- **Testing**: Node.js built-in test runner (`node --test`)

---

## Browser-Based ML Architecture

1. **Offline Training (`ml/train_models.py`)**: scikit-learn pipelines (`SimpleImputer(strategy="median")`, plus `StandardScaler` for Logistic Regression) are trained on `data/water_potability.csv` and exported as `.joblib` pipelines alongside extracted JSON artifacts.
2. **Static Model Artifacts (`src/data/`)**:
   - `randomForestModel.json`: 100 serialized decision tree arrays (`[featureIndex, threshold, leftChild, rightChild, potableProbability]`).
   - `logisticRegressionModel.json`: `StandardScaler` means/scales, coefficients, and intercept.
   - `datasetStats.json`: Feature metadata, observed min/max ranges, medians, 20-bin histograms, `10×10` correlation matrix, missing counts, and dataset presets.
   - `modelMetrics.json`: Test-set evaluation metrics, `2×2` confusion matrices, tree feature importances, and export rounding precision analysis.
3. **Client-Side Execution (`src/lib/inference.js`)**: Validates the 9-element feature vector in exact training order, runs Random Forest tree traversal on raw values and Logistic Regression on standardized values, and checks model agreement without blending probabilities into an ensemble score.

---

## Dataset Overview & Provenance

- **Source file**: `data/water_potability.csv` (`3,276` samples, `9` physicochemical features, `0` duplicate rows).
- **Target balance**: `1,278` potable (`39.0%`) vs. `1,998` non-potable (`61.0%`).
- **Missing values**: `1,434` missing feature cells across `1,265` rows (`ph`: `491`, `Sulfate`: `781`, `Trihalomethanes`: `162`); filled with training-split medians during model training.
- **Provenance note**: The dataset contains physicochemical measurements and binary potability labels without source location, collection date, or sampling-protocol metadata.

---

## Model Performance Comparison

All three classifiers were evaluated on the same stratified **80/20** train/test split (`random_state=42`, **`656`** held-out test samples) using a `0.5` probability threshold:

| Classifier | Role | Accuracy | Precision | Recall | F1-score |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Random Forest** | Primary (Browser Inference) | **64.8%** | **55.8%** | 47.3% | **51.2%** |
| **Decision Tree** | Benchmark Only | 62.7% | 55.2% | 22.7% | 32.1% |
| **Logistic Regression** | Comparison (Browser Inference) | 52.4% | 41.5% | **53.1%** | 46.6% |

> **Note**: Decision Tree weights were not exported for interactive browser prediction and remain reserved for benchmark comparison in the Analytics view.

---

## Local Installation & Commands

### Prerequisites

- Node.js `>= 18` (verified on `v24.12.0` and `npm 11.17.0`)

### Run Frontend Locally

```bash
npm install
npm run dev
```

### Run Tests & Production Build

```bash
npm test
npm run build
npm run preview
```

`npm test` runs `13` tests across `tests/inference.test.mjs` and `tests/analyticsData.test.mjs` using Node's built-in test runner.

---

## Python Model Training & Serialization Note

To inspect or re-run the offline training script:

```bash
pip install -r requirements.txt
python ml/train_models.py
```

- **Known scikit-learn version mismatch**: The preserved `.joblib` model files in `models/` were originally serialized with **scikit-learn `1.9.1`**. Loading them in an environment with **scikit-learn `1.9.0`** emits `InconsistentVersionWarning`. The `.joblib` models have intentionally **not** been retrained, and the deployed web application relies solely on the extracted JSON model files in `src/data/` with no Python runtime dependency.

---

## Project Structure

```text
AquaSense-AI/
├── data/
│   └── water_potability.csv          # Original dataset (3,276 samples)
├── legacy/
│   └── water_quality_dashboard.html  # Preserved original standalone dashboard
├── ml/
│   └── train_models.py               # Portable scikit-learn training script
├── models/
│   ├── decision_tree.joblib          # Preserved trained pipeline
│   ├── logistic_regression.joblib    # Preserved trained pipeline
│   └── random_forest.joblib          # Preserved trained pipeline
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── analytics/                # Charts, heatmap, confusion matrix
│   │   └── ...                       # Navbar, Footer, inputs, gauge, SVG hero
│   ├── data/                         # Extracted dataset & model JSON files
│   ├── lib/                          # Browser ML inference & input validation
│   ├── pages/                        # HomePage, PredictionPage, AnalyticsPage
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── analyticsData.test.mjs        # Dataset & metric integrity checks
│   └── inference.test.mjs            # Inference & validation unit tests
├── index.html
├── package.json
├── requirements.txt
└── vite.config.js
```

---

## Model Limitations & Screening Disclaimer

- **Moderate predictive accuracy**: The primary Random Forest model achieves **64.8%** test accuracy and **47.3%** potable-class recall on imbalanced data (`61.0%` non-potable vs. `39.0%` potable).
- **Imputed inputs**: Significant missingness in `Sulfate` (`23.8%`), `ph` (`15.0%`), and `Trihalomethanes` (`4.9%`) is filled with training medians, which can blur true variance.
- **Incomplete safety scope**: The dataset includes only nine physicochemical indicators and omits bacteria, viruses, heavy metals, and pesticides.
- **Not a safety certification**: Predictions are statistical ML screening results for informational analysis only. They do **not** certify drinking-water safety or replace certified laboratory water testing.

---

## Static Deployment (Vercel)

AquaSense AI is ready for zero-configuration static deployment on **Vercel** using hash-based navigation (`#home`, `#predict`, `#analytics`):

- **Framework Preset**: `Vite`
- **Install Command**: `npm ci`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**: None
- **Serverless Functions / Backend**: None required
