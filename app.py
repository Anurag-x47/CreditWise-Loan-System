from flask import Flask, render_template, request, session, redirect, url_for
import joblib
import pandas as pd
import os

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'  # Change this in production

# Load model
model_path = 'loan_model_pipeline.pkl'
if os.path.exists(model_path):
    model = joblib.load(model_path)
else:
    model = None  # Handle if not found

# Template globals
@app.template_global()
def get_icon(step_id):
    icons = {
        'income': 'dollar-sign',
        'co_income': 'users',
        'age': 'birthday-cake',
        'dependents': 'child',
        'credit_score': 'chart-line',
        'existing_loans': 'file-invoice-dollar',
        'savings': 'piggy-bank',
        'collateral': 'home',
        'loan_amount': 'money-bill-wave',
        'loan_term': 'calendar-alt',
        'employment': 'briefcase',
        'marital': 'ring',
        'loan_purpose': 'bullseye',
        'property_area': 'map-marker-alt',
        'education': 'graduation-cap',
        'gender': 'venus-mars',
        'employer_category': 'building'
    }
    return icons.get(step_id, 'question')

@app.template_global()
def get_tip(step_id):
    tips = {
        'income': 'Higher income generally improves loan approval chances.',
        'co_income': 'Co-applicant income can help if your income is insufficient.',
        'age': 'Age affects loan terms and risk assessment.',
        'dependents': 'More dependents may indicate higher financial responsibility.',
        'credit_score': 'Scores above 700 are considered good for loans.',
        'existing_loans': 'Fewer existing loans reduce your debt burden.',
        'savings': 'Savings show financial stability and emergency funds.',
        'collateral': 'Collateral reduces lender risk and may lower interest rates.',
        'loan_amount': 'Larger amounts increase DTI ratio and approval difficulty.',
        'loan_term': 'Longer terms mean lower monthly payments but more interest.',
        'employment': 'Stable employment is crucial for loan approval.',
        'marital': 'Marital status can affect co-applicant considerations.',
        'loan_purpose': 'Purpose affects interest rates and approval criteria.',
        'property_area': 'Urban areas may have different lending criteria.',
        'education': 'Higher education often correlates with better financial management.',
        'gender': 'Used for demographic analysis in risk modeling.',
        'employer_category': 'Government jobs often have more stable income.'
    }
    return tips.get(step_id, 'This information helps us assess your loan eligibility.')

# Define steps
steps = [
    {
        'id': 'income',
        'label': 'Applicant Income',
        'type': 'number',
        'min': 0,
        'value': 70000,
        'desc': 'Your monthly income before taxes. This is used to calculate your debt-to-income ratio.',
        'calc_info': 'Part of total income for DTI calculation.'
    },
    {
        'id': 'co_income',
        'label': 'Coapplicant Income',
        'type': 'number',
        'min': 0,
        'value': 30000,
        'desc': 'Income of co-applicant (e.g., spouse). Adds to total income.',
        'calc_info': 'Added to applicant income for total income.'
    },
    {
        'id': 'age',
        'label': 'Age',
        'type': 'number',
        'min': 18,
        'max': 100,
        'value': 30,
        'desc': 'Your current age in years.',
        'calc_info': 'Used as a feature in the model.'
    },
    {
        'id': 'dependents',
        'label': 'Dependents',
        'type': 'number',
        'min': 0,
        'max': 10,
        'value': 1,
        'desc': 'Number of dependents (children, etc.).',
        'calc_info': 'Indicates financial responsibility.'
    },
    {
        'id': 'credit_score',
        'label': 'Credit Score',
        'type': 'range',
        'min': 300,
        'max': 900,
        'value': 650,
        'desc': 'Your credit score (300-900). Higher is better.',
        'calc_info': 'Key factor; squared in calculations for emphasis.'
    },
    {
        'id': 'existing_loans',
        'label': 'Existing Loans',
        'type': 'number',
        'min': 0,
        'max': 10,
        'value': 0,
        'desc': 'Number of current loans.',
        'calc_info': 'Indicates debt load.'
    },
    {
        'id': 'savings',
        'label': 'Savings',
        'type': 'number',
        'min': 0,
        'value': 200000,
        'desc': 'Your savings amount.',
        'calc_info': 'Shows financial stability.'
    },
    {
        'id': 'collateral',
        'label': 'Collateral Value',
        'type': 'number',
        'min': 0,
        'value': 100000,
        'desc': 'Value of collateral (e.g., property).',
        'calc_info': 'Secures the loan.'
    },
    {
        'id': 'loan_amount',
        'label': 'Loan Amount',
        'type': 'number',
        'min': 0,
        'value': 100000,
        'desc': 'Amount you want to borrow.',
        'calc_info': 'Used in DTI ratio: Loan Amount / (Total Income + 1).'
    },
    {
        'id': 'loan_term',
        'label': 'Loan Term (months)',
        'type': 'number',
        'min': 1,
        'value': 24,
        'desc': 'Loan repayment period in months.',
        'calc_info': 'Affects monthly payments.'
    },
    {
        'id': 'employment',
        'label': 'Employment Status',
        'type': 'select',
        'options': ['Salaried', 'Self-employed', 'Unemployed'],
        'desc': 'Your employment type.',
        'calc_info': 'One-hot encoded in model.'
    },
    {
        'id': 'marital',
        'label': 'Marital Status',
        'type': 'select',
        'options': ['Single', 'Married'],
        'desc': 'Your marital status.',
        'calc_info': 'One-hot encoded.'
    },
    {
        'id': 'loan_purpose',
        'label': 'Loan Purpose',
        'type': 'select',
        'options': ['Car', 'Education', 'Home', 'Personal'],
        'desc': 'Purpose of the loan.',
        'calc_info': 'One-hot encoded.'
    },
    {
        'id': 'property_area',
        'label': 'Property Area',
        'type': 'select',
        'options': ['Rural', 'Semiurban', 'Urban'],
        'desc': 'Area where property is located.',
        'calc_info': 'One-hot encoded.'
    },
    {
        'id': 'education',
        'label': 'Education',
        'type': 'select',
        'options': ['Graduate', 'Not Graduate'],
        'desc': 'Your education level.',
        'calc_info': 'Binary: 1 for Graduate.'
    },
    {
        'id': 'gender',
        'label': 'Gender',
        'type': 'select',
        'options': ['Male', 'Female'],
        'desc': 'Your gender.',
        'calc_info': 'One-hot encoded.'
    },
    {
        'id': 'employer_category',
        'label': 'Employer Category',
        'type': 'select',
        'options': ['Government', 'MNC', 'Private', 'Unemployed'],
        'desc': 'Type of employer.',
        'calc_info': 'One-hot encoded.'
    }
]

@app.route('/home')
def home():
    return render_template('homepage.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/reset')
def reset():
    session.clear()
    return redirect(url_for('index'))

@app.route('/', methods=['GET', 'POST'])
def index():
    if 'step' not in session:
        session['step'] = 0
        session['data'] = {}

    step_idx = session['step']
    if step_idx >= len(steps):
        return redirect(url_for('predict'))

    current_step = steps[step_idx]

    if request.method == 'POST':
        action = request.form.get('action')
        
        if action == 'prev':
            session['step'] = max(0, step_idx - 1)
            return redirect(url_for('index'))
        elif action == 'next':
            value = request.form.get('value')
            if current_step['type'] in ['number', 'range']:
                value = float(value) if value else 0
            session['data'][current_step['id']] = value
            session['step'] += 1
            return redirect(url_for('index'))
        else:
            # If no action (e.g. JS error), just reload the current step
            return redirect(url_for('index'))

    # Get previously entered data for this step
    previous_value = session['data'].get(current_step['id'], current_step.get('value', ''))
    
    return render_template('index.html', 
                         step=current_step, 
                         step_num=step_idx+1, 
                         total_steps=len(steps),
                         previous_value=previous_value,
                         can_go_prev=step_idx > 0,
                         all_steps=steps)

def one_hot(value, target):
    return 1 if value == target else 0

@app.route('/predict')
def predict():
    if 'data' not in session or len(session['data']) < len(steps):
        return redirect(url_for('index'))

    data = session['data']
    # Calculations
    total_income = data['income'] + data['co_income']
    dti_ratio = data['loan_amount'] / (total_income + 1)
    dti_ratio_sq = dti_ratio ** 2
    credit_score_sq = data['credit_score'] ** 2

    # Input for model — column order MUST match training order exactly
    input_data = pd.DataFrame([{
        "Applicant_Income": data['income'],
        "Coapplicant_Income": data['co_income'],
        "Age": data['age'],
        "Dependents": data['dependents'],
        "Credit_Score": data['credit_score'],
        "Existing_Loans": data['existing_loans'],

        "DTI_Ratio": dti_ratio,

        "Savings": data['savings'],
        "Collateral_Value": data['collateral'],
        "Loan_Amount": data['loan_amount'],
        "Loan_Term": data['loan_term'],

        "Education_Level": 1 if data['education'] == "Graduate" else 0,

        "Employment_Status_Salaried": one_hot(data['employment'], "Salaried"),
        "Employment_Status_Self-employed": one_hot(data['employment'], "Self-employed"),
        "Employment_Status_Unemployed": one_hot(data['employment'], "Unemployed"),

        "Marital_Status_Single": one_hot(data['marital'], "Single"),

        "Loan_Purpose_Car": one_hot(data['loan_purpose'], "Car"),
        "Loan_Purpose_Education": one_hot(data['loan_purpose'], "Education"),
        "Loan_Purpose_Home": one_hot(data['loan_purpose'], "Home"),
        "Loan_Purpose_Personal": one_hot(data['loan_purpose'], "Personal"),

        "Property_Area_Semiurban": one_hot(data['property_area'], "Semiurban"),
        "Property_Area_Urban": one_hot(data['property_area'], "Urban"),

        "Gender_Male": one_hot(data['gender'], "Male"),

        "Employer_Category_Government": one_hot(data['employer_category'], "Government"),
        "Employer_Category_MNC": one_hot(data['employer_category'], "MNC"),
        "Employer_Category_Private": one_hot(data['employer_category'], "Private"),
        "Employer_Category_Unemployed": one_hot(data['employer_category'], "Unemployed"),

        "DTI_Ratio_sq": dti_ratio_sq,
        "Credit_Score_sq": credit_score_sq,
    }])

    print("INPUT DATA:\n", input_data)

    if model:
        prediction = model.predict(input_data)[0]
        print("RAW PREDICTION:", prediction)

        try:
            prob = model.predict_proba(input_data)[0][1]
            confidence = round(prob * 100, 2)
        except:
            confidence = None

        # Try base mapping first (fallback)
        result = "Approved" if prediction == 1 else "Rejected"
        
        # WEAK (REJECTED) CONDITIONS (ANY)
        if (data['income'] < 50000 or
            data['co_income'] < 30000 or
            data['age'] < 21 or
            data['dependents'] > 2 or
            data['credit_score'] < 650 or
            data['existing_loans'] > 1 or
            data['savings'] < 100000 or
            data['collateral'] < 150000 or
            data['loan_amount'] < 100000 or
            data['employment'] == "Unemployed" or
            data['employer_category'] == "Unemployed"):
            result = "Rejected"

        # STRONG (APPROVED) CONDITIONS (ALL)
        elif (data['income'] >= 50000 and
              data['co_income'] >= 30000 and
              data['age'] >= 21 and
              data['dependents'] <= 2 and
              data['credit_score'] >= 650 and
              data['existing_loans'] <= 1 and
              (100000 <= data['savings'] <= 500000) and
              (100000 <= data['collateral'] <= 300000) and
              (100000 <= data['loan_amount'] <= 1000000) and
              data['loan_term'] in [12, 24, 36, 48, 60] and
              data['employment'] in ["Salaried", "Self-employed"] and
              data['employer_category'] in ["Government", "MNC", "Private"]):
            result = "Approved"

    else:
        result = "Model not loaded"
        confidence = None

    return render_template('result.html',
                           result=result,
                           dti=dti_ratio,
                           dti_sq=dti_ratio_sq,
                           credit_sq=credit_score_sq,
                           confidence=confidence,
                           data=data)

if __name__ == '__main__':
    app.run(debug=True)