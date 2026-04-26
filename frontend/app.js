let charts = {};

function showTab(tabId, btn) {
    // Update Nav Buttons
    document.querySelectorAll('.nav-btn').forEach(b => {
        b.classList.remove('active-tab', 'text-cyan-400');
        b.classList.add('text-slate-400');
    });
    btn.classList.add('active-tab');
    btn.classList.remove('text-slate-400');

    // Toggle Sections
    document.querySelectorAll('.tab-content').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');

    // Re-render charts for resize/animation
    if (tabId === 'report') initReportChart();
    if (tabId === 'dashboard') initDashboardChart();
}

function updateSim() {
    const inc = document.getElementById('income').value;
    const crd = document.getElementById('credit').value;
    const emp = document.getElementById('employment').value;

    document.getElementById('incomeVal').innerText = `₹${parseInt(inc).toLocaleString('en-IN')}`;
    document.getElementById('creditVal').innerText = crd;
    document.getElementById('employmentVal').innerText = emp;
}

async function runPrediction() {
    document.getElementById('simLoading').classList.remove('hidden');
    document.getElementById('simEmptyState').classList.add('hidden');

    try {
        const inc = document.getElementById('income').value;
        const crd = document.getElementById('credit').value;
        const emp = document.getElementById('employment').value;

        const response = await fetch("http://127.0.0.1:5000/predict-loan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                income: inc,
                credit_score: crd,
                employment_years: emp
            })
        });

        if (!response.ok) throw new Error("Server error");

        const data = await response.json();

        document.getElementById('simLoading').classList.add('hidden');
        document.getElementById('simResult').classList.remove('hidden');

        const score = data.probability;
        document.getElementById('scoreDisplay').innerText = score + '%';
        document.getElementById('scoreBar').style.width = score + '%';

        const tier = score > 80 ? 'Elite' : (score > 60 ? 'Low Risk' : (score > 40 ? 'Moderate' : 'High Risk'));
        document.getElementById('riskTier').innerText = tier;

        if (data.approved === 1) {
            document.getElementById('explanationText').innerText = "Our model identifies high credit stability and income depth. Bias Audit Status: " + data.bias_flag;
            document.getElementById('scoreBar').className = 'h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-1000 ease-out';
        } else {
            document.getElementById('explanationText').innerText = "Current financial leverage ratios are below optimized benchmarks. Bias Audit Status: " + data.bias_flag;
            document.getElementById('scoreBar').className = 'h-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-1000 ease-out';
        }

    } catch (error) {
        console.error(error);
        document.getElementById('simLoading').classList.add('hidden');
        alert("Failed to connect to backend API.");
    }
}

function initDashboardChart() {
    if (charts.dash) charts.dash.destroy();
    const ctx = document.getElementById('mainDashboardChart').getContext('2d');
    charts.dash = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'FairLoan AI Approval',
                    data: [65, 68, 72, 75, 78, 82],
                    borderColor: '#22d3ee',
                    backgroundColor: 'rgba(34, 211, 238, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3
                },
                {
                    label: 'Market Baseline',
                    data: [58, 59, 61, 60, 62, 61],
                    borderColor: '#475569',
                    borderDash: [5, 5],
                    tension: 0.4,
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
}

function initReportChart() {
    if (charts.report) charts.report.destroy();
    const ctx = document.getElementById('equityChart').getContext('2d');
    charts.report = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Women', 'Minority Groups', 'Under-Banked', 'Rural Areas'],
            datasets: [
                {
                    label: 'Traditional Methods',
                    data: [52, 48, 41, 56],
                    backgroundColor: 'rgba(71, 85, 105, 0.5)',
                    borderRadius: 8
                },
                {
                    label: 'FairLoan AI',
                    data: [70, 68, 62, 74],
                    backgroundColor: 'rgba(34, 211, 238, 0.8)',
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8', padding: 20, font: { size: 14 } }
                }
            },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}

// Init on Load
window.onload = () => {
    initDashboardChart();
    updateSim();
};