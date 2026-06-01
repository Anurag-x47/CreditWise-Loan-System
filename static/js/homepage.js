// Scroll to section
function customScrollTo(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// Check Eligibility Function
function checkEligibility() {
    const income = parseFloat(document.getElementById('income').value);
    const creditScore = parseInt(document.getElementById('creditScore').value);
    const resultContainer = document.getElementById('resultContainer');
    const resultContent = document.getElementById('resultContent');

    // Validation
    if (!income || income <= 0) {
        resultContent.innerHTML = '<div style="color: #f44336;"><i class="fas fa-exclamation-circle"></i> Please enter a valid income</div>';
        resultContainer.classList.add('show');
        return;
    }

    if (!creditScore || creditScore < 300 || creditScore > 900) {
        resultContent.innerHTML = '<div style="color: #f44336;"><i class="fas fa-exclamation-circle"></i> Please enter a credit score between 300 and 900</div>';
        resultContainer.classList.add('show');
        return;
    }

    // Eligibility Logic
    const minIncome = 25000;
    const minCreditScore = 650;

    let eligible = income >= minIncome && creditScore >= minCreditScore;

    if (eligible) {
        const maxLoan = Math.floor(income * 12 * 5);
        resultContent.innerHTML = `
            <h5><i class="fas fa-check-circle"></i> Congratulations! You are Eligible</h5>
            <p>Based on your income (₹${income.toLocaleString()}) and credit score (${creditScore}), you are eligible for a loan.</p>
            <p><strong>Estimated Max Loan Amount:</strong> ₹${maxLoan.toLocaleString()}</p>
            <p style="margin-top: 1rem;"><button class="btn-check" style="width: auto; padding: 0.6rem 1.5rem;">Proceed to Application</button></p>
        `;
        resultContainer.classList.remove('result-not-eligible');
        resultContainer.classList.add('result-eligible');
    } else {
        let reasons = [];
        if (income < minIncome) {
            reasons.push(`Income (₹${income.toLocaleString()}) should be at least ₹${minIncome.toLocaleString()}`);
        }
        if (creditScore < minCreditScore) {
            reasons.push(`Credit score (${creditScore}) should be at least ${minCreditScore}`);
        }

        resultContent.innerHTML = `
            <h5><i class="fas fa-times-circle"></i> Not Eligible Yet</h5>
            <p>We appreciate your interest! Please improve the following:</p>
            <ul style="text-align: left; margin-top: 1rem;">
                ${reasons.map(reason => `<li>${reason}</li>`).join('')}
            </ul>
        `;
        resultContainer.classList.remove('result-eligible');
        resultContainer.classList.add('result-not-eligible');
    }

    resultContainer.classList.add('show');
}

// EMI Calculator Function
function calculateEMI() {
    const P = parseFloat(document.getElementById('loanAmountEmi').value);
    const annualRate = parseFloat(document.getElementById('interestRate').value);
    const N = parseFloat(document.getElementById('loanTerm').value);
    const resultContainer = document.getElementById('emiResultContainer');
    const resultContent = document.getElementById('emiResultContent');

    if (!P || P <= 0 || !annualRate || annualRate <= 0 || !N || N <= 0) {
        resultContent.innerHTML = `
            <h5><i class="fas fa-exclamation-circle"></i> Input Error</h5>
            <p>Please enter valid positive numbers for all fields to calculate your EMI.</p>
        `;
        resultContainer.classList.remove('result-eligible');
        resultContainer.classList.add('result-not-eligible');
        resultContainer.classList.add('show');
        return;
    }

    const R = annualRate / 12 / 100;
    const emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
    const totalPayment = emi * N;
    const totalInterest = totalPayment - P;

    resultContent.innerHTML = `
        <h5><i class="fas fa-check-circle"></i> EMI Calculation Successful!</h5>
        <p>Based on your loan amount (₹${P.toLocaleString()}) and interest rate (${annualRate}%), your EMI is calculated.</p>
        <p style="margin-top: 0.5rem;"><strong>Monthly EMI:</strong> ₹${Math.round(emi).toLocaleString()}</p>
        <hr style="border-color: rgba(76, 175, 80, 0.2); margin: 0.8rem 0;">
        <div style="display: flex; justify-content: space-between; font-size: 0.9rem;">
            <span><i class="fas fa-coins"></i> Total Interest: ₹${Math.round(totalInterest).toLocaleString()}</span>
            <span><i class="fas fa-wallet"></i> Total Amount: ₹${Math.round(totalPayment).toLocaleString()}</span>
        </div>
    `;
    
    resultContainer.classList.remove('result-not-eligible');
    resultContainer.classList.add('result-eligible');
    resultContainer.classList.add('show');
}

// Document Ready
document.addEventListener('DOMContentLoaded', function() {
    // Enter key support for eligibility form
    document.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            const resultContainer = document.getElementById('resultContainer');
            if (resultContainer && resultContainer.closest('.eligibility-section')) {
                checkEligibility();
            }
        }
    });

    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();
                document.querySelector(href).scrollIntoView({
                    behavior: 'smooth'
                });
                // Close navbar if open
                const navbar = document.querySelector('.navbar-collapse');
                if (navbar.classList.contains('show')) {
                    new bootstrap.Collapse(navbar).hide();
                }
            }
        });
    });
});
