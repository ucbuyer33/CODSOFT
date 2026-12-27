document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ---------------- OPTIONAL TACTILE CLICK SOUND (Web Audio) ----------------
    let soundEnabled = false;
    let audioCtx = null;
    const soundToggle = document.getElementById("soundToggle");

    function playClick(freq = 520, duration = 0.025) {
        if (!soundEnabled) return;
        try {
            audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch { /* audio blocked */ }
    }

    soundToggle?.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundToggle.setAttribute("aria-pressed", String(soundEnabled));
        if (soundEnabled) playClick(640, 0.03);
        showToast(soundEnabled ? "Click sounds on" : "Click sounds off");
    });

    // ---------------- LIVE MUMBAI CLOCK ----------------
    const clockEl = document.getElementById("mumbaiClock");
    function updateClock() {
        if (!clockEl) return;
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        }).format(now);
        clockEl.textContent = `${formatted} IST`;
    }
    updateClock();
    setInterval(updateClock, 30000);

    // ---------------- THEME TOGGLE ----------------
    const themeToggle = document.getElementById("themeToggle");
    function syncTheme() {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        themeToggle?.setAttribute("aria-pressed", String(isDark));
    }
    syncTheme();

    themeToggle?.addEventListener("click", () => {
        playClick(460);
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        const apply = () => {
            document.documentElement.setAttribute("data-theme", next);
            syncTheme();
        };
        if (!prefersReducedMotion && typeof document.startViewTransition === "function") {
            document.startViewTransition(apply);
        } else {
            apply();
        }
        try { localStorage.setItem("theme", next); } catch { /* ignore */ }
    });

    // ---------------- TOAST ----------------
    const toastSlot = document.getElementById("toastSlot");
    function showToast(msg) {
        if (!toastSlot) return;
        toastSlot.innerHTML = "";
        const el = document.createElement("div");
        el.className = "toast";
        el.textContent = msg;
        toastSlot.appendChild(el);
        setTimeout(() => el.remove(), 2200);
    }

    // ---------------- OPTIMISTIC EMAIL COPY ----------------
    document.querySelectorAll(".copy-btn").forEach((btn) => {
        let timer = null;
        btn.addEventListener("click", async () => {
            playClick(600);
            const value = btn.dataset.copy;
            const label = btn.querySelector(".copy-label");
            const orig = label.dataset.orig || label.textContent;
            label.dataset.orig = orig;

            clearTimeout(timer);
            label.textContent = "Copied to clipboard";

            try {
                await navigator.clipboard.writeText(value);
            } catch {
                label.textContent = orig;
                showToast(`Copy blocked — ${value}`);
                return;
            }

            timer = setTimeout(() => { label.textContent = orig; }, 1800);
        });
    });

    // ---------------- PLAYGROUND 1: MINI CONFETTI POPPER ----------------
    const confettiBtn = document.getElementById("popConfettiBtn");
    const confettiCanvas = document.getElementById("confettiCanvas");

    if (confettiBtn && confettiCanvas) {
        const ctx = confettiCanvas.getContext("2d");
        let pieces = [];
        let animId = null;

        function resizeCanvas() {
            const rect = confettiCanvas.parentElement.getBoundingClientRect();
            confettiCanvas.width = rect.width;
            confettiCanvas.height = rect.height;
        }
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas, { passive: true });

        function spawnConfetti() {
            playClick(720, 0.035);
            if (prefersReducedMotion) {
                showToast("Confetti popped!");
                return;
            }
            const colors = ["#B8522E", "#D97A54", "#3E7B67", "#C89B3C", "#5B6F99"];
            const cx = confettiCanvas.width / 2;
            const cy = confettiCanvas.height / 2;

            for (let i = 0; i < 36; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 2.2 + Math.random() * 4.5;
                pieces.push({
                    x: cx,
                    y: cy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 2,
                    size: 4 + Math.random() * 3,
                    color: colors[i % colors.length],
                    life: 1
                });
            }
            if (!animId) loopConfetti();
        }

        function loopConfetti() {
            ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            pieces = pieces.filter((p) => p.life > 0.02);
            pieces.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.16;
                p.vx *= 0.985;
                p.life -= 0.022;
                ctx.globalAlpha = Math.max(p.life, 0);
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, p.size, p.size * 0.65);
            });
            ctx.globalAlpha = 1;
            if (pieces.length > 0) {
                animId = requestAnimationFrame(loopConfetti);
            } else {
                animId = null;
            }
        }

        confettiBtn.addEventListener("click", spawnConfetti);
    }

    // ---------------- PLAYGROUND 2: LIVE 5s COUNTDOWN ----------------
    const miniTimer = document.getElementById("miniTimer");
    const timerResetBtn = document.getElementById("timerResetBtn");
    let countdownInterval = null;

    timerResetBtn?.addEventListener("click", () => {
        playClick(540);
        clearInterval(countdownInterval);
        let remaining = 5;
        miniTimer.classList.remove("done");
        miniTimer.textContent = "00:00:05";
        timerResetBtn.textContent = "Counting…";

        countdownInterval = setInterval(() => {
            remaining -= 1;
            if (remaining > 0) {
                playClick(420, 0.015);
                miniTimer.textContent = `00:00:0${remaining}`;
            } else {
                clearInterval(countdownInterval);
                playClick(780, 0.04);
                miniTimer.textContent = "00:00:00";
                miniTimer.classList.add("done");
                timerResetBtn.textContent = "Restart 5s";
            }
        }, 1000);
    });

    // ---------------- PLAYGROUND 3: LIVE URL SLUG BUILDER ----------------
    const slugInput = document.getElementById("miniSlugInput");
    const urlOutput = document.getElementById("miniUrlOutput");

    slugInput?.addEventListener("input", () => {
        const clean = encodeURIComponent(slugInput.value.trim() || "friend");
        urlOutput.textContent = `/card?name=${clean}&t=00:00`;
    });

    // ---------------- INLINE CONTACT FORM ----------------
    const form = document.getElementById("messageForm");
    const fieldset = document.getElementById("formFieldset");
    const formAlert = document.getElementById("formAlert");
    const submitBtn = document.getElementById("submitBtn");
    const noteSent = document.getElementById("noteSent");
    const sendAnotherBtn = document.getElementById("sendAnotherBtn");

    function setErr(inputId, errId, msg) {
        const input = document.getElementById(inputId);
        const err = document.getElementById(errId);
        if (err) err.textContent = msg;
        if (input) input.classList.toggle("error", Boolean(msg));
    }

    function validate(input) {
        const v = input.value.trim();
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRe = /^[+]?[\d\s\-()]{10,20}$/;

        if (input.id === "Name") {
            const ok = v.length >= 2;
            setErr("Name", "nameError", ok ? "" : "Enter at least 2 characters.");
            return ok;
        }
        if (input.id === "Contact") {
            const ok = emailRe.test(v) || phoneRe.test(v.replace(/[\s\-()]/g, ""));
            setErr("Contact", "contactError", ok ? "" : "Enter a valid email or phone.");
            return ok;
        }
        if (input.id === "Message") {
            const ok = v.length >= 10;
            setErr("Message", "messageError", ok ? "" : "Write at least 10 characters.");
            return ok;
        }
        return true;
    }

    form?.querySelectorAll("input, textarea").forEach((el) => {
        el.addEventListener("blur", () => { if (el.value.trim()) validate(el); });
    });

    sendAnotherBtn?.addEventListener("click", () => {
        form.reset();
        form.hidden = false;
        noteSent.hidden = true;
        document.getElementById("Name")?.focus();
    });

    form?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (formAlert) formAlert.hidden = true;

        const fields = [...form.querySelectorAll("input, textarea")];
        if (!fields.map(validate).every(Boolean)) {
            fields.find((f) => f.classList.contains("error"))?.focus();
            return;
        }

        fieldset.disabled = true;
        submitBtn.classList.add("loading");

        try {
            const res = await fetch(form.action, {
                method: "POST",
                body: new FormData(form),
                headers: { Accept: "application/json" }
            });
            if (res.ok) {
                playClick(700, 0.04);
                form.hidden = true;
                noteSent.hidden = false;
            } else {
                const data = await res.json().catch(() => ({}));
                formAlert.textContent = data?.errors?.[0]?.message
                    ? `Could not send: ${data.errors[0].message}`
                    : "The form service rejected this request. Email khshajaf786@gmail.com directly instead.";
                formAlert.hidden = false;
            }
        } catch {
            formAlert.textContent = "Couldn't reach the form service. Check your connection or email khshajaf786@gmail.com directly.";
            formAlert.hidden = false;
        } finally {
            fieldset.disabled = false;
            submitBtn.classList.remove("loading");
        }
    });
});
