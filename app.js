document.addEventListener('DOMContentLoaded', () => {
  const navWrapper = document.getElementById('floatingNav');
  const toggleBtn = document.getElementById('logoMenuBtn');
  const branchMenu = document.getElementById('branchMenu');

  if (toggleBtn && branchMenu) {
    toggleBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = branchMenu.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', (event) => {
      if (!navWrapper.contains(event.target)) {
        branchMenu.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        branchMenu.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  let targetY = 85;
  let currentY = 85;

  function updateTargetY(clientY) {
    const minTop = 20;
    const maxBottom = window.innerHeight - 100;
    targetY = Math.max(minTop, Math.min(clientY - 32, maxBottom));
  }

  window.addEventListener('mousemove', (event) => updateTargetY(event.clientY), { passive: true });
  window.addEventListener('touchmove', (event) => {
    if (event.touches.length > 0) updateTargetY(event.touches[0].clientY);
  }, { passive: true });

  function animateLogoPosition() {
    currentY += (targetY - currentY) * 0.08;
    if (navWrapper) navWrapper.style.top = `${currentY.toFixed(1)}px`;
    requestAnimationFrame(animateLogoPosition);
  }
  requestAnimationFrame(animateLogoPosition);

  const bookingForm = document.getElementById('bookingForm');
  const sumupStatusBox = document.getElementById('sumupStatusBox');
  const submitBtn = document.getElementById('submitBookingBtn');

  if (bookingForm) {
    fetch('/api/health')
      .then((response) => response.json())
      .then((data) => {
        if (!data.sumupEnabled && sumupStatusBox) {
          sumupStatusBox.className = 'status-banner status-standby';
          sumupStatusBox.textContent = 'Passarel·la SumUp en espera de clau API: pots registrar igualment la teva sol·licitud de visita (60 € descomptables) i et confirmarem el pagament directament.';
          if (submitBtn) submitBtn.textContent = 'Registrar sol·licitud de visita (60 €)';
        } else if (data.sumupEnabled && sumupStatusBox) {
          sumupStatusBox.className = 'status-banner status-active';
          sumupStatusBox.textContent = 'Pagament SumUp actiu. El pagament de 60 € es gestiona de forma segura en completar la sol·licitud.';
        }
      })
      .catch(() => {
        if (sumupStatusBox) {
          sumupStatusBox.className = 'status-banner status-standby';
          sumupStatusBox.textContent = 'Mode local: el registre i el pagament requereixen el backend desplegat.';
        }
      });

    bookingForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = Object.fromEntries(new FormData(bookingForm).entries());
      if (submitBtn) submitBtn.disabled = true;

      try {
        const response = await fetch('/api/sumup-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const result = await response.json();

        if (result.ok && !result.sumupActive) {
          alert(`Referència ${result.referencia}: ${result.message}`);
          bookingForm.reset();
        } else if (result.ok && result.sumupActive) {
          alert(`Checkout SumUp creat (${result.checkoutId}). Redirigint al pagament de 60 €.`);
          if (result.checkoutUrl) window.location.assign(result.checkoutUrl);
        } else {
          alert(result.error || 'No s’ha pogut processar la sol·licitud.');
        }
      } catch (error) {
        alert('Error de connexió amb el servidor.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});
