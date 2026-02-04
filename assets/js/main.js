
document.addEventListener('DOMContentLoaded', () => {

    // --- Mobile Menu ---
    const menuToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // --- Smooth Scroll ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // Close mobile menu if open
                navMenu.classList.remove('active');
            }
        });
    });

    // --- Sticky Header Shadow & Scroll Top ---
    const header = document.querySelector('.header');
    const scrollTopBtn = document.querySelector('.scroll-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)";
        } else {
            header.style.boxShadow = "none";
        }

        if (window.scrollY > 400) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- FAQ Accordion ---
    document.querySelectorAll('.faq-question').forEach(item => {
        item.addEventListener('click', () => {
            const answer = item.nextElementSibling;
            const parent = item.parentElement;

            // Close others (optional)
            document.querySelectorAll('.faq-answer').forEach(a => {
                if (a !== answer) a.classList.remove('show');
            });

            answer.classList.toggle('show');
        });
    });

    // --- Price Accordion ---
    document.querySelectorAll('.price-header').forEach(item => {
        item.addEventListener('click', () => {
            const list = item.nextElementSibling;
            list.classList.toggle('active');
        });
    });

    // --- Modal Logic ---
    const modalOverlay = document.getElementById('modal-lead');
    const serviceModalOverlay = document.getElementById('modal-service');
    const openModalBtns = document.querySelectorAll('.open-modal');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const serviceContent = document.getElementById('service-content-text');
    const serviceTitle = document.getElementById('service-modal-title');
    const serviceInput = document.getElementById('form-service');

    // Open Lead Modal
    openModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // Check if it's a service button to pre-fill
            const serviceName = btn.dataset.service;
            if (serviceName) {
                if (serviceInput) serviceInput.value = serviceName;
            }
            modalOverlay.classList.add('open');
        });
    });

    // Open Service Details Modal
    document.querySelectorAll('.btn-details').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const service = btn.dataset.service;
            const desc = btn.dataset.desc;

            if (serviceTitle) serviceTitle.textContent = service;
            if (serviceContent) serviceContent.textContent = desc;

            serviceModalOverlay.classList.add('open');
        });
    });

    // Close Modals
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modalOverlay.classList.remove('open');
            serviceModalOverlay.classList.remove('open');
        });
    });

    // Close on click outside
    window.addEventListener('click', (e) => {
        if (e.target === modalOverlay) modalOverlay.classList.remove('open');
        if (e.target === serviceModalOverlay) serviceModalOverlay.classList.remove('open');
    });

    // --- Timer ---
    const timerEl = document.getElementById('timer-display');
    if (timerEl) {
        // Set deadline to 24 hours from now
        let deadline = new Date();
        deadline.setHours(24, 0, 0, 0); // End of today

        function updateTimer() {
            const now = new Date();
            const diff = deadline - now;

            if (diff <= 0) {
                // Reset for demo
                deadline.setDate(deadline.getDate() + 1);
            }

            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((diff / 1000 / 60) % 60);
            const seconds = Math.floor((diff / 1000) % 60);

            timerEl.innerHTML = `
                <div class="timer-unit"><span>${hours}</span><div class="timer-label">Часов</div></div>
                <div class="timer-unit"><span style="opacity:0.5">:</span></div> 
                <div class="timer-unit"><span>${minutes}</span><div class="timer-label">Минут</div></div>
                <div class="timer-unit"><span style="opacity:0.5">:</span></div> 
                <div class="timer-unit"><span>${seconds}</span><div class="timer-label">Секунд</div></div>
            `;
        }
        setInterval(updateTimer, 1000);
        updateTimer();
    }

    // --- Reviews Slider ---
    const track = document.querySelector('.slider-track');
    if (track) {
        const slides = document.querySelectorAll('.review-slide');
        const prevBtn = document.querySelector('.prev-review');
        const nextBtn = document.querySelector('.next-review');
        let index = 0;

        function updateSlider() {
            track.style.transform = `translateX(-${index * 100}%)`;
        }

        nextBtn.addEventListener('click', () => {
            index = (index + 1) % slides.length;
            updateSlider();
        });

        prevBtn.addEventListener('click', () => {
            index = (index - 1 + slides.length) % slides.length;
            updateSlider();
        });
    }

    // --- Form Submission ---
    const form = document.getElementById('lead-form');
    // Function to show toast
    const showToast = (msg, type) => {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = msg;
        document.body.appendChild(toast);

        // Trigger reflow
        toast.offsetHeight;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    if (form) {
        // Phone Mask
        const phoneInput = form.querySelector('input[name="phone"]');
        phoneInput.addEventListener('input', (e) => {
            let x = e.target.value.replace(/\D/g, '').match(/(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
            if (!x[2]) {
                e.target.value = x[1] ? '+7' : '';
                return;
            }
            e.target.value = !x[2] ? x[1] : '+7 (' + x[2] + (x[3] ? ') ' + x[3] : '') + (x[4] ? '-' + x[4] : '') + (x[5] ? '-' + x[5] : '');
        });

        // Submit
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';

            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            data.agreement = form.querySelector('input[name="agreement"]').checked;

            try {
                const res = await fetch('api/lead.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                const result = await res.json();

                if (result.success) {
                    showToast(result.message, 'success');
                    form.reset();
                    modalOverlay.classList.remove('open');
                } else {
                    showToast(result.message, 'error');
                }
            } catch (err) {
                showToast('Ошибка сети. Попробуйте позже.', 'error');
                console.error(err);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }

    // --- Inline Form Submission ---
    const inlineForm = document.getElementById('inline-lead-form');
    if (inlineForm) {
        // Phone Mask
        const phoneInput = inlineForm.querySelector('input[name="phone"]');
        phoneInput.addEventListener('input', (e) => {
            let x = e.target.value.replace(/\D/g, '').match(/(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
            if (!x[2]) {
                e.target.value = x[1] ? '+7' : '';
                return;
            }
            e.target.value = !x[2] ? x[1] : '+7 (' + x[2] + (x[3] ? ') ' + x[3] : '') + (x[4] ? '-' + x[4] : '') + (x[5] ? '-' + x[5] : '');
        });

        // Submit
        inlineForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = inlineForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';

            const formData = new FormData(inlineForm);
            const data = Object.fromEntries(formData.entries());
            // Assume agreement is true for inline form as it's implied by clicking, or add hidden field/checkbox.
            // For now, let's just pass true manually since the text says "By clicking..."
            data.agreement = true;

            try {
                const res = await fetch('api/lead.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                const result = await res.json();

                if (result.success) {
                    showToast(result.message, 'success');
                    inlineForm.reset();
                } else {
                    showToast(result.message, 'error');
                }
            } catch (err) {
                showToast('Ошибка сети. Попробуйте позже.', 'error');
                console.error(err);
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
    // --- 3D Tilt Effect ---
    const tiltCards = document.querySelectorAll('.service-card, .doctor-card, .promo-card');

    tiltCards.forEach(card => {
        // Add required classes if not present
        card.classList.add('tilt-card');

        // Wrap content if needed or just apply to card itself (simple version)
        // For better effect, we rotate the card itself

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -5; // Max 5 deg
            const rotateY = ((x - centerX) / centerX) * 5;  // Max 5 deg

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });

    // --- Spotlight Effect ---
    const grid = document.getElementById('why-us-grid');
    if (grid) {
        grid.addEventListener('mousemove', (e) => {
            const cards = grid.querySelectorAll('.feature-card-spotlight');

            cards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });
    }
});
