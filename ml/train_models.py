import json
import platform
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "water_potability.csv"
MODELS_DIR = BASE_DIR / "models"
OUTPUT_JSON_PATH = Path(__file__).resolve().parent / "data.json"
METADATA_PATH = MODELS_DIR / "model_metadata.json"

df = pd.read_csv(DATA_PATH)
F = [c for c in df.columns if c != "Potability"]
dups = int(df.duplicated().sum())
X, y = df[F], df.Potability
Xtr, Xte, ytr, yte = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

imp = lambda: SimpleImputer(strategy="median")
models = {
    "Logistic Regression": Pipeline(
        [
            ("i", imp()),
            ("s", StandardScaler()),
            ("m", LogisticRegression(max_iter=1000, class_weight="balanced")),
        ]
    ),
    "Decision Tree": Pipeline(
        [
            ("i", imp()),
            (
                "m",
                DecisionTreeClassifier(
                    max_depth=6,
                    min_samples_leaf=10,
                    class_weight="balanced",
                    random_state=42,
                ),
            ),
        ]
    ),
    "Random Forest": Pipeline(
        [
            ("i", imp()),
            (
                "m",
                RandomForestClassifier(
                    n_estimators=100,
                    max_depth=10,
                    min_samples_leaf=3,
                    class_weight="balanced",
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    ),
}

MODELS_DIR.mkdir(parents=True, exist_ok=True)
res = {}
exported_files = {}

for n, p in models.items():
    p.fit(Xtr, ytr)
    pr = p.predict(Xte)
    res[n] = dict(
        acc=accuracy_score(yte, pr),
        prec=precision_score(yte, pr),
        rec=recall_score(yte, pr),
        f1=f1_score(yte, pr),
        cm=confusion_matrix(yte, pr).tolist(),
    )
    model_filename = f'{n.lower().replace(" ", "_")}.joblib'
    model_path = MODELS_DIR / model_filename
    joblib.dump(p, model_path)
    exported_files[n] = model_filename
    print(n, {k: (round(v, 3) if k != "cm" else v) for k, v in res[n].items()})

model_metadata = {
    "scikit_learn_version": sklearn.__version__,
    "joblib_version": joblib.__version__,
    "python_version": platform.python_version(),
    "models": exported_files,
}
with METADATA_PATH.open("w", encoding="utf-8") as f:
    json.dump(model_metadata, f, indent=2)

rf = models["Random Forest"]
lr = models["Logistic Regression"]
fi = dict(zip(F, rf.named_steps["m"].feature_importances_.round(4).tolist()))
dfi = dict(
    zip(
        F,
        models["Decision Tree"].named_steps["m"].feature_importances_.round(4).tolist(),
    )
)
med = rf.named_steps["i"].statistics_.round(4).tolist()

# Histograms
hist = {}
for c in F:
    d = df[c].dropna()
    b = np.linspace(d.min(), d.max(), 21)
    hist[c] = dict(
        edges=b.round(3).tolist(),
        h0=np.histogram(df[df.Potability == 0][c].dropna(), b)[0].tolist(),
        h1=np.histogram(df[df.Potability == 1][c].dropna(), b)[0].tolist(),
    )
rng = {c: [round(float(df[c].min()), 2), round(float(df[c].max()), 2)] for c in F}


# Trees
def tree(t):
    T = t.tree_
    v = T.value[:, 0, :]
    p = v[:, 1] / v.sum(1)
    return [
        [
            int(T.feature[i]),
            round(float(T.threshold[i]), 3) if T.feature[i] >= 0 else 0,
            int(T.children_left[i]),
            int(T.children_right[i]),
            round(float(p[i]), 3),
        ]
        for i in range(T.node_count)
    ]


trees = [tree(t) for t in rf.named_steps["m"].estimators_]
m = lr.named_steps["m"]
sc = lr.named_steps["s"]
lrj = dict(
    mean=sc.mean_.round(4).tolist(),
    scale=sc.scale_.round(4).tolist(),
    coef=m.coef_[0].round(4).tolist(),
    b=float(m.intercept_[0]),
)

# Presets: confident correct test rows
P = rf.predict_proba(Xte)[:, 1]
tm = Xte.copy()
tm["p"] = P
tm["y"] = yte


def pick(cls, asc):
    s = tm[tm.y == cls].dropna()
    s = s.sort_values("p", ascending=asc)
    return s.iloc[2][F].round(2).tolist()


presets = dict(
    potable=pick(1, False),
    non=pick(0, True),
    median=[round(x, 2) for x in med],
)
corr = df.corr().round(2)
data = dict(
    F=F,
    n=len(df),
    dups=dups,
    miss={c: int(df[c].isna().sum()) for c in F},
    cls=[int((y == 0).sum()), int((y == 1).sum())],
    res=res,
    fi=fi,
    dfi=dfi,
    med=med,
    hist=hist,
    rng=rng,
    trees=trees,
    lr=lrj,
    presets=presets,
    corrL=corr.columns.tolist(),
    corr=corr.values.tolist(),
    ntest=len(yte),
    sklearn_version=sklearn.__version__,
)
s = json.dumps(data, separators=(",", ":"))
with OUTPUT_JSON_PATH.open("w", encoding="utf-8") as f:
    f.write(s)
print(len(s) // 1024, "KB", "dups", dups, fi)
