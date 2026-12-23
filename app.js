document.addEventListener('DOMContentLoaded', () => {
  const navWrapper = document.getElementById('floatingNav');
  const toggleBtn = document.getElementById('logoMenuBtn');
  const branchMenu = document.getElementById('branchMenu');

  let menuOpen = false;

  function closeMenu() {
    if (!branchMenu || !toggleBtn) return;
    branchMenu.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    menuOpen = false;
  }

  if (toggleBtn && branchMenu) {
    toggleBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = branchMenu.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      menuOpen = isOpen;
      // Freeze the menu in place while it is open so links stay clickable
      if (menuOpen) targetY = currentY;
    });

    document.addEventListener('click', (event) => {
      if (!navWrapper.contains(event.target)) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  let targetY = 0;
  let currentY = 0;

  function getMinTop() {
    const header = document.querySelector('.site-header');
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    return Math.max(20, headerBottom + 14);
  }

  function updateTargetY(clientY) {
    if (menuOpen) return;
    const minTop = getMinTop();
    const maxBottom = window.innerHeight - 100;
    targetY = Math.max(minTop, Math.min(clientY - 32, maxBottom));
  }

  targetY = getMinTop();
  currentY = targetY;
  if (navWrapper) navWrapper.style.top = `${currentY}px`;

  window.addEventListener('resize', () => {
    const minTop = getMinTop();
    if (targetY < minTop) targetY = minTop;
    if (currentY < minTop) currentY = minTop;
  });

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

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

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
      const dniInput = document.getElementById('dniFile');
      const dniFile = dniInput && dniInput.files ? dniInput.files[0] : null;

      if (!dniFile) {
        alert('Cal adjuntar una foto del DNI o del DIC equivalent.');
        return;
      }
      const allowedDni = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
      if (!allowedDni.includes(dniFile.type)) {
        alert('Format del DNI/DIC no admès. Fes servir JPG, PNG, WEBP o PDF.');
        return;
      }
      if (dniFile.size > 3 * 1024 * 1024) {
        alert('La imatge del DNI/DIC és massa gran. El màxim és de 3 MB.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      try {
        const dniDataUrl = await readFileAsDataUrl(dniFile);
        const payload = {
          clientName: formData.clientName,
          clientEmail: formData.clientEmail,
          clientPhone: formData.clientPhone,
          telegram: formData.telegram,
          avatarUrl: formData.avatarUrl || '',
          projectType: formData.projectType,
          notes: formData.notes || '',
          consent: formData.consent === 'on',
          dni: dniDataUrl
        };

        const response = await fetch('/api/sumup-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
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
