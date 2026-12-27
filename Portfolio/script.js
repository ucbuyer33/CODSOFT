document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Elements
    const themeToggle = document.getElementById("themeToggle");
    const menuToggle = document.getElementById("menuToggle");
    const navbar = document.getElementById("navbar");
    const toastRegion = document.getElementById("toastRegion");

    // Modals & Form
    const messageModal = document.getElementById("messageModal");
    const messageForm = document.getElementById("messageForm");
    const formFieldset = document.getElementById("formFieldset");
    const formAlert = document.getElementById("formAlert");
    const submitBtn = document.getElementById("submitBtn");
    const formSuccessState = document.getElementById("formSuccessState");
    const resetFormBtn = document.getElementById("resetFormBtn");

    // Command Palette (Accessible Combobox)
    const cmdModal = document.getElementById("cmdModal");
    const cmdTrigger = document.getElementById("cmdTrigger");
    const cmdInput = document.getElementById("cmdInput");
    const cmdList = document.getElementById("cmdList");
    const cmdEmpty = document.getElementById("cmdEmpty");
    const cmdQueryEcho = document.getElementById("cmdQueryEcho");
    const cmdClearBtn = document.getElementById("cmdClearBtn");

    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    let lastFocusedElement = null;

    // Helper: View Transition wrapper with graceful fallback
    function withViewTransition(callback) {
        if (!prefersReducedMotion && typeof document.startViewTransition === "function") {
            document.startViewTransition(callback);
        } else {
            callback();
        }
    }

    // ---------------- TOASTS ----------------
    function showToast(message) {
        if (!toastRegion) return;
        const toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = message;
        toastRegion.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(4px)";
            toast.style.transition = "opacity 180ms ease, transform 180ms ease";
            setTimeout(() => toast.remove(), 180);
        }, 2600);
    }

    // ---------------- THEME ----------------
    function syncThemeState() {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        themeToggle?.setAttribute("aria-pressed", String(isDark));
    }

    function toggleTheme() {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        withViewTransition(() => {
            document.documentElement.setAttribute("data-theme", next);
            syncThemeState();
        });
        try { localStorage.setItem("theme", next); } catch { /* ignore storage errors */ }
    }

    syncThemeState();
    themeToggle?.addEventListener("click", toggleTheme);

    // ---------------- MOBILE MENU ----------------
    function setMenuOpen(open) {
        if (!navbar || !menuToggle) return;
        navbar.classList.toggle("open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
    }

    menuToggle?.addEventListener("click", () => {
        const isOpen = navbar?.classList.contains("open");
        setMenuOpen(!isOpen);
    });

    document.addEventListener("click", (e) => {
        if (!navbar?.classList.contains("open")) return;
        if (!navbar.contains(e.target) && !menuToggle?.contains(e.target)) {
            setMenuOpen(false);
        }
    });

    // Smooth anchor navigation without hash clutter
    document.addEventListener("click", (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
        setMenuOpen(false);
    });

    // ---------------- OBSERVERS (REVEAL & ACTIVE NAV) ----------------
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            document.querySelectorAll(".site-nav a").forEach((a) => {
                a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
        });
    }, { rootMargin: "-35% 0px -55% 0px" });

    document.querySelectorAll("section[id]").forEach((sec) => navObserver.observe(sec));

    // ---------------- STACK FILTERING ----------------
    const filterTabs = document.querySelectorAll(".filter-tab");
    const stackRows = document.querySelectorAll("#stackList .stack-row");

    filterTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const category = tab.dataset.filter;
            withViewTransition(() => {
                filterTabs.forEach((t) => {
                    const active = t === tab;
                    t.classList.toggle("active", active);
                    t.setAttribute("aria-selected", String(active));
                });
                stackRows.forEach((row) => {
                    row.hidden = category !== "all" && row.dataset.category !== category;
                });
            });
        });
    });

    // ---------------- OPTIMISTIC COPY TO CLIPBOARD ----------------
    document.querySelectorAll(".copy-action").forEach((btn) => {
        let resetTimer = null;

        btn.addEventListener("click", async () => {
            const value = btn.dataset.copy;
            const label = btn.querySelector(".copy-label");
            const originalText = label ? label.dataset.orig || label.textContent : "";
            if (label && !label.dataset.orig) label.dataset.orig = originalText;

            // Optimistic UI update
            clearTimeout(resetTimer);
            btn.classList.add("copied");
            if (label) label.textContent = "Copied";

            try {
                await navigator.clipboard.writeText(value);
                showToast(`Copied ${value}`);
            } catch {
                // Rollback if clipboard permission is blocked
                btn.classList.remove("copied");
                if (label) label.textContent = originalText;
                showToast(`Copy blocked by browser. Email: ${value}`);
                return;
            }

            resetTimer = setTimeout(() => {
                btn.classList.remove("copied");
                if (label) label.textContent = originalText;
            }, 2000);
        });
    });

    // ---------------- MODAL CONTROLLER ----------------
    function openModal(modal, focusTarget) {
        if (!modal) return;
        lastFocusedElement = document.activeElement;
        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        requestAnimationFrame(() => focusTarget?.focus());
    }

    function closeModal(modal) {
        if (!modal || !modal.classList.contains("open")) return;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        lastFocusedElement?.focus();
    }

    // ---------------- CONTACT FORM ----------------
    function setFieldError(inputId, errorId, message) {
        const input = document.getElementById(inputId);
        const err = document.getElementById(errorId);
        if (err) err.textContent = message;
        if (input) input.classList.toggle("error", Boolean(message));
    }

    function validateField(input) {
        const val = input.value.trim();
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRe = /^[+]?[\d\s\-()]{10,20}$/;

        if (input.id === "Name") {
            const ok = val.length >= 2;
            setFieldError("Name", "nameError", ok ? "" : "Please enter at least 2 characters.");
            return ok;
        }
        if (input.id === "Contact") {
            const ok = emailRe.test(val) || phoneRe.test(val.replace(/[\s\-()]/g, ""));
            setFieldError("Contact", "contactError", ok ? "" : "Enter a valid email address or phone number.");
            return ok;
        }
        if (input.id === "Message") {
            const ok = val.length >= 10;
            setFieldError("Message", "messageError", ok ? "" : "Please write at least 10 characters.");
            return ok;
        }
        return true;
    }

    function resetContactForm() {
        if (!messageForm) return;
        messageForm.reset();
        messageForm.hidden = false;
        if (formSuccessState) formSuccessState.hidden = true;
        if (formAlert) {
            formAlert.hidden = true;
            formAlert.textContent = "";
        }
        if (formFieldset) formFieldset.disabled = false;
        submitBtn?.classList.remove("loading");
        ["Name", "Contact", "Message"].forEach((id) => {
            setFieldError(id, `${id.toLowerCase()}Error`, "");
        });
    }

    ["sendMessageBtn", "heroMessageBtn"].forEach((id) => {
        document.getElementById(id)?.addEventListener("click", () => {
            resetContactForm();
            openModal(messageModal, document.getElementById("Name"));
        });
    });

    messageModal?.querySelector(".modal-close")?.addEventListener("click", () => closeModal(messageModal));
    messageModal?.addEventListener("click", (e) => {
        if (e.target === messageModal) closeModal(messageModal);
    });
    resetFormBtn?.addEventListener("click", () => {
        resetContactForm();
        document.getElementById("Name")?.focus();
    });

    messageForm?.querySelectorAll("input, textarea").forEach((field) => {
        field.addEventListener("blur", () => {
            if (field.value.trim()) validateField(field);
        });
    });

    messageForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (formAlert) formAlert.hidden = true;

        const fields = [...messageForm.querySelectorAll("input, textarea")];
        const allValid = fields.map(validateField).every(Boolean);
        if (!allValid) {
            fields.find((f) => f.classList.contains("error"))?.focus();
            return;
        }

        if (formFieldset) formFieldset.disabled = true;
        submitBtn?.classList.add("loading");

        try {
            const response = await fetch(messageForm.action, {
                method: "POST",
                body: new FormData(messageForm),
                headers: { Accept: "application/json" }
            });

            if (response.ok) {
                messageForm.hidden = true;
                if (formSuccessState) formSuccessState.hidden = false;
                resetFormBtn?.focus();
            } else {
                const data = await response.json().catch(() => ({}));
                const detail = data?.errors?.[0]?.message;
                if (formAlert) {
                    formAlert.textContent = detail
                        ? `Could not send: ${detail}`
                        : "The form service rejected this request. Please retry or email khshajaf786@gmail.com directly.";
                    formAlert.hidden = false;
                }
            }
        } catch {
            if (formAlert) {
                formAlert.textContent =
                    "Couldn't reach the form service right now. Check your connection or email khshajaf786@gmail.com directly.";
                formAlert.hidden = false;
            }
        } finally {
            if (formFieldset) formFieldset.disabled = false;
            submitBtn?.classList.remove("loading");
        }
    });

    // ---------------- ACCESSIBLE COMBOBOX COMMAND PALETTE ----------------
    const commands = [
        { id: "cmd-about", label: "Jump to About", hint: "01", run: () => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" }) },
        { id: "cmd-stack", label: "Jump to Stack", hint: "02", run: () => document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" }) },
        { id: "cmd-projects", label: "Jump to Projects", hint: "03", run: () => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" }) },
        { id: "cmd-resume", label: "Jump to Background & Resume", hint: "04", run: () => document.getElementById("resume")?.scrollIntoView({ behavior: "smooth" }) },
        { id: "cmd-contact", label: "Jump to Contact", hint: "05", run: () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }) },
        { id: "cmd-theme", label: "Toggle Light / Dark Theme", hint: "Theme", run: toggleTheme },
        { id: "cmd-msg", label: "Open Contact Form", hint: "Action", run: () => { resetContactForm(); openModal(messageModal, document.getElementById("Name")); } },
        { id: "cmd-copy", label: "Copy Email Address", hint: "khshajaf786@gmail.com", run: () => navigator.clipboard.writeText("khshajaf786@gmail.com").then(() => showToast("Copied khshajaf786@gmail.com")) },
        { id: "cmd-pdf", label: "Download Resume (PDF)", hint: "PDF", run: () => document.querySelector('a[href="Assets/Resume.pdf"]')?.click() },
        { id: "cmd-gh", label: "Open GitHub Profile", hint: "External", run: () => window.open("https://github.com/shajafkhan", "_blank", "noopener") }
    ];

    let filteredCommands = [...commands];
    let activeIndex = 0;

    function renderCommands() {
        if (!cmdList || !cmdInput) return;
        cmdList.innerHTML = "";

        if (filteredCommands.length === 0) {
            cmdList.hidden = true;
            if (cmdEmpty) cmdEmpty.hidden = false;
            if (cmdQueryEcho) cmdQueryEcho.textContent = cmdInput.value.trim();
            cmdInput.setAttribute("aria-activedescendant", "");
            return;
        }

        cmdList.hidden = false;
        if (cmdEmpty) cmdEmpty.hidden = true;

        filteredCommands.forEach((cmd, idx) => {
            const li = document.createElement("li");
            li.id = cmd.id;
            li.className = "cmd-option";
            li.setAttribute("role", "option");
            li.setAttribute("aria-selected", String(idx === activeIndex));
            li.innerHTML = `<span>${cmd.label}</span><span class="cmd-hint">${cmd.hint}</span>`;
            li.addEventListener("click", () => executeCommand(cmd));
            cmdList.appendChild(li);
        });

        cmdInput.setAttribute("aria-activedescendant", filteredCommands[activeIndex].id);
    }

    function executeCommand(cmd) {
        closeModal(cmdModal);
        cmd.run();
    }

    function openCommandPalette() {
        if (!cmdInput) return;
        cmdInput.value = "";
        filteredCommands = [...commands];
        activeIndex = 0;
        renderCommands();
        openModal(cmdModal, cmdInput);
    }

    cmdTrigger?.addEventListener("click", openCommandPalette);
    cmdModal?.addEventListener("click", (e) => {
        if (e.target === cmdModal) closeModal(cmdModal);
    });

    cmdClearBtn?.addEventListener("click", () => {
        if (!cmdInput) return;
        cmdInput.value = "";
        filteredCommands = [...commands];
        activeIndex = 0;
        renderCommands();
        cmdInput.focus();
    });

    cmdInput?.addEventListener("input", () => {
        const q = cmdInput.value.toLowerCase().trim();
        filteredCommands = commands.filter(
            (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
        );
        activeIndex = 0;
        renderCommands();
    });

    cmdInput?.addEventListener("keydown", (e) => {
        if (!filteredCommands.length) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            activeIndex = (activeIndex + 1) % filteredCommands.length;
            renderCommands();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
            renderCommands();
        } else if (e.key === "Enter") {
            e.preventDefault();
            executeCommand(filteredCommands[activeIndex]);
        }
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            if (cmdModal?.classList.contains("open")) closeModal(cmdModal);
            else openCommandPalette();
        } else if (e.key === "Escape") {
            closeModal(cmdModal);
            closeModal(messageModal);
            setMenuOpen(false);
        }
    });
});
