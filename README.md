DiagInfect — Infectious Disease Risk Diagnosis Web Application

DiagInfect is a Machine Learning-powered web application designed to assist in diagnosing and assessing the risk of infectious diseases—specifically distinguishing between Necrotizing Fasciitis (NF) and Cellulitis using clinical laboratory data. Developed as a Senior Project (B.Sc. in Computer Science, Mahasarakham University, 2025).

🎯 Problem & Solution

Clinical datasets often suffer from missing values (e.g., unrecorded CRP test results), which can significantly degrade Machine Learning model performance.

DiagInfect solves this by providing an end-to-end pipeline through an interactive web interface:

Data Ingestion & Inspection: Upload patient laboratory data (.csv / .xlsx), inspect column statistics (min, max, mean, SD), and detect missing values.

Cluster-Based Imputation: Automatically fill missing binary/categorical values (CRP) using unsupervised clustering algorithms (K-Means, Mean-Shift, HDBSCAN, and Random Forest).

Ensemble Modeling: Combine multiple models using XGBoost to improve stability and clustering quality.

Classification & Prediction: Train/test evaluation (90:10 and 80:20 splits) using Extra Tree, supporting both single-record manual input and batch file prediction with downloadable .xlsx reports.

📊 Key Results

Evaluated on a real-world dataset of 2,215 patient records from Mahasarakham Hospital (2014–2020) using laboratory features (CT, HB, PT, NA, WBC, CRP).

Best Single Clustering Model: Mean-Shift achieved the most balanced cluster separation (Silhouette: 0.532, Davies-Bouldin: 0.358, Calinski-Harabasz: 1163.03).

Ensemble Performance: Combining models via XGBoost improved clustering metrics (up to Silhouette: 0.979, ARI: 1.0, MI: 0.65–0.69).

Classification Accuracy: Reached 0.70 Accuracy (80:20 split) with ensemble configurations (MeanShift + HDBSCAN, KMeans + HDBSCAN + Random Forest, and all 4 models combined).

✨ Features

Drag-and-Drop Upload: Supports .csv, .xls, and .xlsx datasets.

Interactive Feature Selection: Choose input features, target label column, and preview missing value counts before processing.

Model Comparison Dashboard: Compare clustering quality side-by-side (Silhouette, Davies-Bouldin, Calinski-Harabasz, ARI, Mutual Information).

Classification Report: View Precision, Recall, F1-score, Support, and Accuracy across different Train-Test splits (90:10, 80:20).

Dual Prediction Modes:

Single-record form entry for quick individual assessment.

Batch file upload for bulk diagnosis.

Export Results: Download imputed datasets and prediction outputs as Excel (.xlsx) files.

🛠️ Tech Stack

Frontend: Angular (TypeScript, SCSS, HTML5)

Machine Learning & Data Processing (Backend): Python

Data Handling: pandas, numpy

Modeling & Imputation: scikit-learn, hdbscan, xgboost, mlxtend

📂 Project Structure (Frontend)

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


🚀 Getting Started (Frontend)

# 1. Clone the repository
git clone https://github.com/<your-username>/diaglnfect.git
cd diaglnfect

# 2. Install dependencies
npm install

# 3. Run the development server
ng serve


Navigate to http://localhost:4200/ in your browser.

(Note: Ensure the Python ML backend API is running for imputation, training, and prediction endpoints.)

👥 Authors

Thitiwat Khlaisuvan — Computer Science, Mahasarakham University

Khongsak Sutthithang — Computer Science, Mahasarakham University

Advisor: Asst. Prof. Dr. Rapeeporn Chamchong
