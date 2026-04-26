from flask import Flask, request, jsonify
from flask_cors import CORS

import pickle
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# ==============================
# LOAD MODEL & SCALER (ROBUST PATH)
# ==============================

BASE_DIR = os.path.dirname(__file__)

model = pickle.load(
    open(os.path.join(BASE_DIR, "loan_model.pkl"), "rb")
)

scaler = pickle.load(
    open(os.path.join(BASE_DIR, "scaler.pkl"), "rb")
)

print("✅ Model & Scaler Loaded Successfully")

# ==============================
# HOME ROUTE
# ==============================

@app.route("/")
def home():
    return jsonify({
        "message": "🚀 FairLoan AI Backend Running"
    })

# ==============================
# PREDICTION ROUTE
# ==============================

@app.route("/predict-loan", methods=["POST"])
def predict_loan():

    try:
        data = request.json

        # ==============================
        # INPUT VALIDATION
        # ==============================
        required_fields = ["income", "credit_score", "employment_years"]

        for field in required_fields:
            if field not in data:
                return jsonify({
                    "error": f"Missing field: {field}"
                }), 400

        # ==============================
        # EXTRACT INPUT
        # ==============================
        income = float(data["income"])
        credit_score = float(data["credit_score"])
        employment_years = float(data["employment_years"])

        # ==============================
        # PREPARE DATA
        # ==============================
        features = np.array([[income, credit_score, employment_years]])
        scaled_features = scaler.transform(features)

        # ==============================
        # MODEL PREDICTION
        # ==============================
        prediction = int(model.predict(scaled_features)[0])
        probability = float(model.predict_proba(scaled_features)[0][1])

        # ==============================
        # CONFIDENCE LEVEL
        # ==============================
        if probability > 0.75:
            confidence = "High"
        elif probability > 0.5:
            confidence = "Medium"
        else:
            confidence = "Low"

        # ==============================
        # BIAS FLAG (Simple Heuristic)
        # ==============================
        if credit_score < 500:
            bias_flag = "⚠️ High risk of rejection bias"
        else:
            bias_flag = "✅ Low bias risk"

        # ==============================
        # EXPLAINABILITY (MODEL WEIGHTS)
        # ==============================
        weights = model.coef_[0]

        explanation = {
            "income_weight": round(weights[0], 3),
            "credit_weight": round(weights[1], 3),
            "employment_weight": round(weights[2], 3)
        }

        # ==============================
        # RESPONSE
        # ==============================
        return jsonify({
            "approved": prediction,
            "probability": round(probability * 100, 2),
            "confidence": confidence,
            "bias_flag": bias_flag,
            "explanation": explanation
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


# ==============================
# RUN SERVER
# ==============================

if __name__ == "__main__":
    app.run()