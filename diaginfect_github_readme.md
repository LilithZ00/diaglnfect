<div align="center">

# 🦠 DiagInfect

**Infectious Disease Risk Diagnosis & Missing-Data Imputation Web Application**

[![Angular](https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-189AB4?style=for-the-badge&logo=xgboost&logoColor=white)](https://xgboost.readthedocs.io/)

> A Machine Learning-powered web application that assists clinicians in distinguishing **Necrotizing Fasciitis (NF)** from **Cellulitis** using clinical laboratory data, featuring cluster-based imputation and ensemble modeling.

[Overview](#-overview) • [Architecture](#-pipeline--architecture) • [Key Results](#-key-results) • [Features](#-features) • [Getting Started](#-getting-started)

</div>

---

## 📌 Overview

Clinical laboratory datasets frequently suffer from **missing values** (e.g., unrecorded `CRP` test results), which degrades predictive accuracy in healthcare ML systems.

Developed as a **B.Sc. Senior Project in Computer Science** at **Mahasarakham University (2025)**, **DiagInfect** provides an interactive, end-to-end web workflow to:
- **Inspect & clean** real-world patient datasets (`.csv`, `.xls`, `.xlsx`).
- **Impute missing values** (`CRP`) using unsupervised clustering algorithms.
- **Evaluate & ensemble** multiple models for higher stability and accuracy.
- **Predict disease risk** for individual patients or batch files with exportable Excel reports.

---

## 🔄 Pipeline & Architecture

```mermaid
flowchart LR
    A[📂 Upload CSV/XLSX] --> B[📊 Feature Selection & Stats]
    B --> C[🧩 Cluster-Based Imputation<br/>K-Means / Mean-Shift / HDBSCAN / RF]
    C --> D[🔗 Ensemble Modeling<br/>XGBoost]
    D --> E[🌳 Classification & Eval<br/>Extra Tree 90:10 / 80:20]
    E --> F[🎯 Predict & Export .XLSX]
```

---

## 📊 Key Results

Evaluated on **2,215 real-world patient records** from **Mahasarakham Hospital (2014–2020)** across 6 clinical laboratory features (`CT`, `HB`, `PT`, `NA`, `WBC`, `CRP`).

### 1. Clustering Imputation Comparison (Single Model)

| Model | Silhouette Score ↑ | Davies-Bouldin Index ↓ | Calinski-Harabasz ↑ |
| :--- | :---: | :---: | :---: |
| **Mean-Shift** ⭐ | **0.532** | **0.358** | 1163.03 |
| **K-Means** | 0.506 | 0.566 | **5160.867** |
| **Random Forest** | 0.051 | 3.436 | 106.944 |
| **HDBSCAN** | -0.046 | 2.725 | 48.701 |

### 2. Ensemble & Classification Highlights (`80:20` Train-Test Split)

| Configuration | Silhouette ↑ | ARI ↑ | Mutual Info ↑ | Accuracy ↑ |
| :--- | :---: | :---: | :---: | :---: |
| **Mean-Shift + HDBSCAN** | 0.703 | **1.00** | 0.684 | **0.70** |
| **K-Means + HDBSCAN + RF** | 0.391 | **1.00** | 0.658 | **0.70** |
| **All 4 Models Combined** | **0.979** | **1.00** | 0.673 | **0.70** |

---

## ✨ Features

| Feature | Description |
| :--- | :--- |
| **Drag-and-Drop Upload** | Supports `.csv`, `.xls`, and `.xlsx` datasets with instant preview. |
| **Interactive Data Explorer** | Select input features, target label column, and view `min`, `max`, `mean`, `SD`, and missing-value counts. |
| **Multi-Algorithm Imputation** | Compare **K-Means**, **Mean-Shift**, **HDBSCAN**, and **Random Forest** side-by-side. |
| **XGBoost Ensemble Builder** | Combine multiple clustering outputs to boost stability and cluster quality. |
| **Classification Report** | Inspect `Precision`, `Recall`, `F1-score`, `Support`, and `Accuracy` across `90:10` and `80:20` splits. |
| **Dual Prediction Modes** | Run quick **single-record** assessments or **batch file** predictions and export results to `.xlsx`. |

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | `Angular` • `TypeScript` • `SCSS` • `HTML5` |
| **Backend / ML** | `Python` • `pandas` • `numpy` • `scikit-learn` • `hdbscan` • `xgboost` • `mlxtend` |
| **Tools** | `VS Code` • `Git` • `Angular CLI` |

---

## 📂 Project Structure

<details>
<summary><b>Click to expand frontend directory tree</b></summary>

```text
diaglnfect-main/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── home/                # File upload & dataset setup
│   │   │   ├── classified/          # Classification report & model evaluation
│   │   │   ├── cross-validation/    # Train-test split validation
│   │   │   ├── ensemble-technique/  # Multi-model ensemble (XGBoost)
│   │   │   ├── predict/             # Batch/single prediction interface
│   │   │   └── predict2/            # Secondary prediction view
│   │   ├── app.component.*
│   │   └── app.routes.ts
│   └── assets/image/                # UI icons & logo
├── angular.json
└── package.json
```

</details>

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/diaglnfect.git
cd diaglnfect

# 2. Install frontend dependencies
npm install

# 3. Start the Angular development server
ng serve
```

Open `http://localhost:4200/` in your browser.

> **Note:** Make sure the Python ML backend API is running to enable imputation, training, and prediction endpoints.

---

## 👥 Authors

| Name | Role / Affiliation |
| :--- | :--- |
| **Thitiwat Khlaisuvan** | B.Sc. Computer Science, Mahasarakham University |
| **Khongsak Sutthithang** | B.Sc. Computer Science, Mahasarakham University |
| **Asst. Prof. Dr. Rapeeporn Chamchong** | Project Advisor, Faculty of Informatics, MSU |

<div align="center">
  <sub>Made with ❤️ as a Senior Project at Mahasarakham University (2025)</sub>
</div>