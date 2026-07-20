/* ==========================================
   PropRaiser Main Custom JavaScript
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Hide loader
  const loader = document.getElementById('loading-screen');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      loader.style.visibility = 'hidden';
    }, 400);
  }

  // Initialize AOS (Animate on Scroll)
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      easing: 'ease-out-cubic'
    });
  }

  // Counter animation logic
  const counters = document.querySelectorAll('.counter');
  if (counters.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = +entry.target.getAttribute('data-target');
          let count = 0;
          const speed = target / 50;
          const updateCount = () => {
            count += speed;
            if (count < target) {
              entry.target.innerText = Math.ceil(count).toLocaleString('fa-IR');
              setTimeout(updateCount, 30);
            } else {
              entry.target.innerText = target.toLocaleString('fa-IR');
            }
          };
          updateCount();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
  }

  // Auto initialize tooltips and popovers if bootstrap present
  if (typeof bootstrap !== 'undefined') {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
      return new bootstrap.Tooltip(tooltipTriggerEl);
    });
  }
});

// Interactive Plan Switcher Function
function selectChallengePlan(planId, planName, planPrice) {
  const modalName = document.getElementById('selectedPlanName');
  const modalPrice = document.getElementById('selectedPlanPrice');
  const planInput = document.getElementById('selectedPlanIdInput');

  if (modalName) modalName.innerText = planName;
  if (modalPrice) modalPrice.innerText = '$' + planPrice;
  if (planInput) planInput.value = planId;

  const buyModal = new bootstrap.Modal(document.getElementById('buyChallengeModal'));
  buyModal.show();
}

// Show Toast Notification
function showNotificationToast(message, type = 'success') {
  const toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) return;

  const toastEl = document.createElement('div');
  toastEl.className = `toast toast-glass align-items-center show mb-3`;
  toastEl.setAttribute('role', 'alert');
  toastEl.setAttribute('aria-live', 'assertive');
  toastEl.setAttribute('aria-atomic', 'true');

  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="fas ${type === 'success' ? 'fa-check-circle text-success' : 'fa-exclamation-circle text-warning'} fa-lg"></i>
        <span>${message}</span>
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  toastContainer.appendChild(toastEl);
  setTimeout(() => {
    toastEl.remove();
  }, 5000);
}
