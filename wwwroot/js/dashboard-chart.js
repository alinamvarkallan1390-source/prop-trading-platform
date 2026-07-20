/* ==========================================
   PropRaiser Dashboard Equity Growth Chart
   ========================================== */

function initEquityChart(dates, values) {
  const ctx = document.getElementById('equityGrowthChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, 'rgba(0, 242, 254, 0.4)');
  gradient.addColorStop(1, 'rgba(0, 242, 254, 0.0)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [{
        label: 'رشد اکویتی ($)',
        data: values,
        borderColor: '#00f2fe',
        borderWidth: 3,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#00f2fe',
        pointRadius: 5,
        pointHoverRadius: 8,
        fill: true,
        backgroundColor: gradient,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          borderColor: '#00f2fe',
          borderWidth: 1,
          titleFont: { family: 'Vazirmatn' },
          bodyFont: { family: 'Vazirmatn' },
          callbacks: {
            label: function(context) {
              return ' اکویتی: $' + context.raw.toLocaleString();
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#94a3b8', font: { family: 'Vazirmatn' } }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: {
            color: '#94a3b8',
            font: { family: 'Vazirmatn' },
            callback: function(value) {
              return '$' + value.toLocaleString();
            }
          }
        }
      }
    }
  });
}
