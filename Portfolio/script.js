const CONFIG = {
    TIP_DURATION: 8000,
    TIP_DELAY: 2200,
    ROLES: [
        "Frontend Web Developer",
        "BSc IT Student",
        "UI/UX Micro-Interaction Builder",
        "JavaScript & Python Enthusiast"
    ]
};

document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Elements
    const header = document.getElementById("siteHeader");
    const scrollProgress = document.getElementById("scrollProgress");
    const menuToggle = document.getElementById("menu-toggle");
    const navbar = document.getElementById("navbar");
    const themeToggle = document.getElementById("themeToggle");
    const darkModeTip = document.getElementById("darkModeTip");
    const backToTop = document.getElementById("backToTop");
    const backToTopRing = document.getElementById("backToTopRing");
    const toastContainer = document.getElementById("toastContainer");

    // Modals & Form
    const messageModal = document.getElementById("messageModal");
    const openMsgBtn = document.getElementById("sendMessageBtn");
    const messageForm = document.getElementById("messageForm");
    const formSuccessState = document.getElementById("formSuccessState");
    const resetFormBtn = document.getElementById("resetFormBtn");

    // Command Palette
    const cmdModal = document.getElementById("cmdModal");
    const cmdTrigger = document.getElementById("cmdTrigger");
    const cmdInput = document.getElementById("cmdInput");
    const cmdList = document.getElementById("cmdList");

    // Auto year
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ---------------- TOASTS ----------------
    function showToast(message) {
        if (!toastContainer) return;
        const toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(8px)";
            toast.style.transition = "all 0.25s ease";
            setTimeout(() => toast.remove(), 250);
        }, 2600);
    }

    // ---------------- THEME ----------------
    function syncThemeCheckbox() {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        if (themeToggle) themeToggle.checked = current === "dark";
    }

    function toggleTheme(silent = false) {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        syncThemeCheckbox();
        try { localStorage.setItem("theme", next); } catch (e) {}
        hideDarkModeTip();
        if (!silent) showToast(`Switched to ${next} mode`);
    }

    function hideDarkModeTip() {
        if (darkModeTip?.classList.contains("show")) {
            darkModeTip.classList.remove("show");
            try { localStorage.setItem("darkModeTipSeen", "true"); } catch (e) {}
        }
    }

    function setupTheme() {
        syncThemeCheckbox();
        themeToggle?.addEventListener("change", () => toggleTheme(false));

        try {
            if (!localStorage.getItem("darkModeTipSeen") && darkModeTip) {
                setTimeout(() => {
                    darkModeTip.classList.add("show");
                    setTimeout(hideDarkModeTip, CONFIG.TIP_DURATION);
                }, CONFIG.TIP_DELAY);

                darkModeTip.querySelector(".tip-close")?.addEventListener("click", (e) => {
                    e.stopPropagation();
                    hideDarkModeTip();
                });
            }
        } catch (e) {}
    }

    // ---------------- HERO CANVAS CONSTELLATION ----------------
    function setupHeroCanvas() {
        const canvas = document.getElementById("heroCanvas");
        if (!canvas || prefersReducedMotion) return;
        const ctx = canvas.getContext("2d");
        let width, height, particles = [];
        const mouse = { x: null, y: null, radius: 130 };

        function resize() {
            const rect = canvas.parentElement.getBoundingClientRect();
            width = canvas.width = rect.width;
            height = canvas.height = rect.height;
            const count = Math.min(Math.floor((width * height) / 18000), 65);
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                r: Math.random() * 1.8 + 1
            }));
        }

        window.addEventListener("resize", resize, { passive: true });
        canvas.parentElement.addEventListener("mousemove", (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        }, { passive: true });
        canvas.parentElement.addEventListener("mouseleave", () => {
            mouse.x = mouse.y = null;
        });

        resize();

        function animate() {
            ctx.clearRect(0, 0, width, height);
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            const dotColor = isDark ? "rgba(147, 197, 253, 0.55)" : "rgba(37, 99, 235, 0.4)";

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                if (mouse.x !== null) {
                    const dx = p.x - mouse.x;
                    const dy = p.y - mouse.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < mouse.radius && dist > 0) {
                        const force = (mouse.radius - dist) / mouse.radius;
                        p.x += (dx / dist) * force * 1.2;
                        p.y += (dy / dist) * force * 1.2;
                    }
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = dotColor;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dist = Math.hypot(p.x - q.x, p.y - q.y);
                    if (dist < 120) {
                        const alpha = (1 - dist / 120) * (isDark ? 0.22 : 0.16);
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = isDark
                            ? `rgba(96, 165, 250, ${alpha})`
                            : `rgba(37, 99, 235, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }
        animate();
    }

    // ---------------- TYPEWRITER ----------------
    function setupTypewriter() {
        const el = document.getElementById("typewriterText");
        if (!el || prefersReducedMotion) return;

        let roleIdx = 0, charIdx = 0, deleting = false;

        function tick() {
            const current = CONFIG.ROLES[roleIdx];
            if (!deleting) {
                el.textContent = current.slice(0, ++charIdx);
                if (charIdx === current.length) {
                    deleting = true;
                    setTimeout(tick, 1900);
                    return;
                }
            } else {
                el.textContent = current.slice(0, --charIdx);
                if (charIdx === 0) {
                    deleting = false;
                    roleIdx = (roleIdx + 1) % CONFIG.ROLES.length;
                }
            }
            setTimeout(tick, deleting ? 38 : 68);
        }
        setTimeout(tick, 900);
    }

    // ---------------- INTERSECTION OBSERVERS ----------------
    function setupObservers() {
        // Section fade-in + skill bar animation + stat counters
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("visible");

                // Animate skill bars when skills section enters
                entry.target.querySelectorAll(".skill-bar[data-width]").forEach((bar) => {
                    bar.style.width = bar.dataset.width;
                });

                // Animate counters
                entry.target.querySelectorAll(".stat-value[data-count]").forEach((el) => {
                    if (el.dataset.counted) return;
                    el.dataset.counted = "true";
                    const target = Number(el.dataset.count);
                    const duration = 900;
                    const start = performance.now();
                    function step(now) {
                        const progress = Math.min((now - start) / duration, 1);
                        el.textContent = Math.floor(progress * target);
                        if (progress < 1) requestAnimationFrame(step);
                        else el.textContent = target;
                    }
                    requestAnimationFrame(step);
                });

                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.14 });

        document.querySelectorAll(".fade-in").forEach((el) => revealObserver.observe(el));

        // Active nav link observer
        const sections = document.querySelectorAll("section[id]");
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    document.querySelectorAll("nav a").forEach((a) => {
                        a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
                    });
                }
            });
        }, { rootMargin: "-40% 0px -50% 0px" });

        sections.forEach((sec) => navObserver.observe(sec));
    }

    // ---------------- SCROLL PROGRESS & BACK TO TOP ----------------
    function setupScrollUI() {
        const circumference = 2 * Math.PI * 20;
        let ticking = false;

        function onScroll() {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

                if (scrollProgress) scrollProgress.style.width = `${ratio * 100}%`;
                header?.classList.toggle("scrolled", scrollTop > 16);
                backToTop?.classList.toggle("show", scrollTop > 400);

                if (backToTopRing) {
                    backToTopRing.style.strokeDashoffset = circumference * (1 - ratio);
                }
                ticking = false;
            });
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        backToTop?.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        onScroll();
    }

    // ---------------- SPOTLIGHT & 3D TILT ----------------
    function setupInteractiveCards() {
        document.querySelectorAll(".spotlight-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
                card.style.setProperty("--my", `${e.clientY - rect.top}px`);
            }, { passive: true });
        });

        if (prefersReducedMotion || window.matchMedia("(hover: none)").matches) return;

        document.querySelectorAll(".tilt-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
            }, { passive: true });

            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        });
    }

    // ---------------- SKILL FILTERS ----------------
    function setupSkillFilters() {
        const buttons = document.querySelectorAll(".filter-btn");
        const cards = document.querySelectorAll("#skillsGrid .skill-card");

        buttons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const filter = btn.dataset.filter;
                buttons.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle("active", active);
                    b.setAttribute("aria-selected", String(active));
                });

                cards.forEach((card) => {
                    const match = filter === "all" || card.dataset.category === filter;
                    card.classList.toggle("hidden", !match);
                });
            });
        });
    }

    // ---------------- COPY TO CLIPBOARD ----------------
    function setupCopyButtons() {
        document.querySelectorAll("[data-copy]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const text = btn.dataset.copy;
                try {
                    await navigator.clipboard.writeText(text);
                    showToast(`Copied: ${text}`);
                } catch {
                    showToast("Could not copy automatically");
                }
            });
        });
    }

    // ---------------- SMOOTH SCROLL & MOBILE MENU ----------------
    function setupNavigation() {
        document.addEventListener("click", (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (!link) return;
            const targetId = link.getAttribute("href").slice(1);
            const target = document.getElementById(targetId);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
            navbar?.classList.remove("active");
            if (menuToggle) menuToggle.checked = false;
        });

        menuToggle?.addEventListener("change", () => {
            navbar?.classList.toggle("active", menuToggle.checked);
        });
    }

    // ---------------- MESSAGE MODAL & VALIDATION ----------------
    function toggleModal(modalEl, show) {
        if (!modalEl) return;
        modalEl.classList.toggle("show", show);
        modalEl.setAttribute("aria-hidden", String(!show));
        document.body.style.overflow = show ? "hidden" : "";
    }

    function clearFormErrors() {
        if (!messageForm) return;
        messageForm.querySelectorAll(".error-message").forEach((el) => (el.textContent = ""));
        messageForm.querySelectorAll("input, textarea").forEach((el) => el.classList.remove("error"));
    }

    function setFieldError(inputId, errorId, msg) {
        const input = document.getElementById(inputId);
        const err = document.getElementById(errorId);
        if (err) err.textContent = msg;
        if (input) input.classList.toggle("error", Boolean(msg));
    }

    function validateField(input) {
        const value = input.value.trim();
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRe = /^[+]?[\d\s\-()]{10,20}$/;

        if (input.id === "Name") {
            const ok = value.length >= 2;
            setFieldError("Name", "nameError", ok ? "" : "Name must be at least 2 characters");
            return ok;
        }
        if (input.id === "Contact") {
            const ok = emailRe.test(value) || phoneRe.test(value.replace(/[\s\-()]/g, ""));
            setFieldError("Contact", "contactError", ok ? "" : "Enter a valid email or mobile number");
            return ok;
        }
        if (input.id === "Message") {
            const ok = value.length >= 10;
            setFieldError("Message", "messageError", ok ? "" : "Message must be at least 10 characters");
            return ok;
        }
        return true;
    }

    function resetContactModal() {
        if (!messageForm) return;
        messageForm.reset();
        messageForm.hidden = false;
        if (formSuccessState) formSuccessState.hidden = true;
        clearFormErrors();
        const submitBtn = messageForm.querySelector("button[type='submit']");
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Send Message";
        }
    }

    function setupMessageModal() {
        openMsgBtn?.addEventListener("click", () => {
            resetContactModal();
            toggleModal(messageModal, true);
            setTimeout(() => document.getElementById("Name")?.focus(), 80);
        });

        messageModal?.querySelectorAll(".close-btn").forEach((btn) => {
            btn.addEventListener("click", () => toggleModal(messageModal, false));
        });

        messageModal?.addEventListener("click", (e) => {
            if (e.target === messageModal) toggleModal(messageModal, false);
        });

        resetFormBtn?.addEventListener("click", () => {
            resetContactModal();
            document.getElementById("Name")?.focus();
        });

        messageForm?.querySelectorAll("input, textarea").forEach((input) => {
            input.addEventListener("blur", () => {
                if (input.value.trim()) validateField(input);
            });
        });

        messageForm?.addEventListener("submit", async (e) => {
            e.preventDefault();
            const inputs = [...messageForm.querySelectorAll("input, textarea")];
            const valid = inputs.map(validateField).every(Boolean);
            if (!valid) return;

            const submitBtn = messageForm.querySelector("button[type='submit']");
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";

            try {
                const res = await fetch(messageForm.action, {
                    method: "POST",
                    body: new FormData(messageForm),
                    headers: { Accept: "application/json" }
                });
                if (res.ok) {
                    messageForm.hidden = true;
                    if (formSuccessState) formSuccessState.hidden = false;
                    showToast("Message sent successfully!");
                } else {
                    const data = await res.json().catch(() => ({}));
                    showToast(data?.errors?.[0]?.message || "Submission failed. Please try again.");
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Send Message";
                }
            } catch {
                showToast("Network error. Please check your connection.");
                submitBtn.disabled = false;
                submitBtn.textContent = "Send Message";
            }
        });
    }

    // ---------------- COMMAND PALETTE ----------------
    function setupCommandPalette() {
        const commands = [
            { label: "Go to Home", hint: "#home", action: () => document.getElementById("home")?.scrollIntoView({ behavior: "smooth" }) },
            { label: "Go to About Me", hint: "#about", action: () => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" }) },
            { label: "Go to Skills", hint: "#skills", action: () => document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" }) },
            { label: "Go to Projects", hint: "#projects", action: () => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" }) },
            { label: "Go to Resume", hint: "#resume", action: () => document.getElementById("resume")?.scrollIntoView({ behavior: "smooth" }) },
            { label: "Go to Contact", hint: "#contact", action: () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }) },
            { label: "Toggle Dark / Light Mode", hint: "Theme", action: () => toggleTheme(false) },
            { label: "Send Direct Message", hint: "Modal", action: () => { resetContactModal(); toggleModal(messageModal, true); } },
            { label: "Copy Email Address", hint: "khshajaf786@gmail.com", action: () => navigator.clipboard.writeText("khshajaf786@gmail.com").then(() => showToast("Email copied!")) },
            { label: "Download Resume (PDF)", hint: "PDF", action: () => document.querySelector(".resume-btn")?.click() },
            { label: "Open GitHub Profile", hint: "External", action: () => window.open("https://github.com/shajafkhan", "_blank", "noopener") }
        ];

        let selectedIdx = 0;
        let filtered = [...commands];

        function render() {
            if (!cmdList) return;
            cmdList.innerHTML = "";
            if (!filtered.length) {
                cmdList.innerHTML = `<li class="cmd-item">No matching commands</li>`;
                return;
            }
            filtered.forEach((cmd, idx) => {
                const li = document.createElement("li");
                li.className = `cmd-item${idx === selectedIdx ? " selected" : ""}`;
                li.setAttribute("role", "option");
                li.innerHTML = `<span>${cmd.label}</span><span class="cmd-hint">${cmd.hint}</span>`;
                li.addEventListener("click", () => {
                    toggleModal(cmdModal, false);
                    cmd.action();
                });
                cmdList.appendChild(li);
            });
        }

        function openCmd() {
            if (cmdInput) cmdInput.value = "";
            filtered = [...commands];
            selectedIdx = 0;
            render();
            toggleModal(cmdModal, true);
            setTimeout(() => cmdInput?.focus(), 60);
        }

        cmdTrigger?.addEventListener("click", openCmd);
        cmdModal?.addEventListener("click", (e) => {
            if (e.target === cmdModal) toggleModal(cmdModal, false);
        });

        cmdInput?.addEventListener("input", () => {
            const q = cmdInput.value.toLowerCase().trim();
            filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
            selectedIdx = 0;
            render();
        });

        cmdInput?.addEventListener("keydown", (e) => {
            if (!filtered.length) return;
            if (e.key === "ArrowDown") {
                e.preventDefault();
                selectedIdx = (selectedIdx + 1) % filtered.length;
                render();
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
                render();
            } else if (e.key === "Enter") {
                e.preventDefault();
                toggleModal(cmdModal, false);
                filtered[selectedIdx]?.action();
            }
        });

        document.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                if (cmdModal?.classList.contains("show")) toggleModal(cmdModal, false);
                else openCmd();
            }
            if (e.key === "Escape") {
                toggleModal(cmdModal, false);
                toggleModal(messageModal, false);
                hideDarkModeTip();
                navbar?.classList.remove("active");
                if (menuToggle) menuToggle.checked = false;
            }
        });
    }

    // INIT
    setupTheme();
    setupHeroCanvas();
    setupTypewriter();
    setupObservers();
    setupScrollUI();
    setupInteractiveCards();
    setupSkillFilters();
    setupCopyButtons();
    setupNavigation();
    setupMessageModal();
    setupCommandPalette();
});
