// Custom JavaScript for Loan Predictor

document.addEventListener('DOMContentLoaded', function() {
    // ===== DARK MODE FUNCTIONALITY =====
    
    // Define darkModeToggle first so it's available to all functions
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    // Check for saved dark mode preference
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        enableDarkMode();
    }
    
    // Dark mode toggle button handler
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', function() {
            if (document.body.classList.contains('dark-mode')) {
                disableDarkMode();
            } else {
                enableDarkMode();
            }
        });
    }
    
    function enableDarkMode() {
        // Add dark mode class to all elements
        document.body.classList.add('dark-mode');
        document.querySelector('.main-content')?.classList.add('dark-mode');
        document.querySelectorAll('.navbar').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('footer').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.bg-light').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.step-card').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.result-card').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.step-indicator-compact').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.step-badge').forEach(el => {
            el.classList.add('dark-mode');
            if (el.classList.contains('pending')) el.classList.add('pending');
            if (el.classList.contains('active')) el.classList.add('active');
            if (el.classList.contains('completed')) el.classList.add('completed');
        });
        document.querySelectorAll('.form-control').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.form-select').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.btn-outline-secondary').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.alert-info').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.alert-success').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.alert-warning').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.info-panel').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.calculation-item').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.calc-icon').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.details-section').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.detail-list').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.progress').forEach(el => el.classList.add('dark-mode'));
        document.querySelectorAll('.step-counter').forEach(el => el.classList.add('dark-mode'));
        
        // Update toggle button icon
        if (darkModeToggle) {
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            darkModeToggle.title = 'Switch to Light Mode';
        }
        
        localStorage.setItem('darkMode', 'true');
    }
    
    function disableDarkMode() {
        // Remove dark mode class from all elements
        document.body.classList.remove('dark-mode');
        document.querySelector('.main-content')?.classList.remove('dark-mode');
        document.querySelectorAll('.navbar').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('footer').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.bg-light').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.step-card').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.result-card').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.step-indicator-compact').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.step-badge').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.form-control').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.form-select').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.btn-outline-secondary').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.alert-info').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.alert-success').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.alert-warning').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.info-panel').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.calculation-item').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.calc-icon').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.details-section').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.detail-list').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.progress').forEach(el => el.classList.remove('dark-mode'));
        document.querySelectorAll('.step-counter').forEach(el => el.classList.remove('dark-mode'));
        
        // Update toggle button icon
        if (darkModeToggle) {
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            darkModeToggle.title = 'Switch to Dark Mode';
        }
        
        localStorage.setItem('darkMode', 'false');
    }

    // ===== RANGE INPUT FUNCTIONALITY =====
    const rangeInput = document.getElementById('rangeInput');
    const rangeValue = document.getElementById('rangeValue');

    if (rangeInput && rangeValue) {
        rangeInput.addEventListener('input', function() {
            rangeValue.textContent = this.value;
        });
    }

    // ===== FORM SUBMISSION =====
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            // Get the button that triggered the submit
            const submitter = e.submitter;
            if (submitter) {
                // Save original content to restore if needed
                const originalContent = submitter.innerHTML;
                
                // Add loading state to the clicked button
                submitter.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                
                // Disable all submit buttons to prevent double submission
                // We use a slight timeout to ensure the browser captures the button value
                setTimeout(() => {
                    form.querySelectorAll('button[type="submit"]').forEach(btn => {
                        btn.disabled = true;
                    });
                }, 10);
            }
        });
    });

    // ===== STEP CARD ANIMATION =====
    const stepCard = document.querySelector('.step-card');
    if (stepCard) {
        stepCard.style.opacity = '0';
        stepCard.style.transform = 'translateY(20px)';
        setTimeout(() => {
            stepCard.style.transition = 'all 0.5s ease';
            stepCard.style.opacity = '1';
            stepCard.style.transform = 'translateY(0)';
        }, 100);
    }
});