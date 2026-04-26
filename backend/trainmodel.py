print("TRAIN MODEL FILE STARTED")

import pandas as pd
import pickle
import os

from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

print("Libraries Loaded")

# Load dataset
base_dir = os.path.dirname(os.path.abspath(__file__))
data_path = os.path.join(base_dir, "../Dataset/loan_data.csv")
data = pd.read_csv(data_path)

print(data.head())

X = data[['income','credit_score','employment_years']]

y = data['loan_approved']

scaler = StandardScaler()

X_scaled = scaler.fit_transform(X)

model = LogisticRegression()

model.fit(X_scaled,y)

pickle.dump(model,open(os.path.join(base_dir, "loan_model.pkl"),"wb"))

pickle.dump(scaler,open(os.path.join(base_dir, "scaler.pkl"),"wb"))

print("MODEL TRAINED SUCCESSFULLY")