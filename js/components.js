/* =====================================================
   SHARED SITE COMPONENTS
   Loads the shared navigation and footer, then wires up
   accessible mobile navigation and dropdown behaviour.
   ===================================================== */

async function loadMenu() {
    const container = document.getElementById("site-menu");
    if (!container) return;

    const menuURL = new URL("../components/menu.html", import.meta.url);

    try {
        const response = await fetch(menuURL);

        if (!response.ok) {
            throw new Error(`Cannot load menu.html: ${response.status}`);
        }

        container.innerHTML = await response.text();
        initializeMenu(container);
    } catch (error) {
        console.error("Menu loading error:", error);
    }
}


/* =====================================================
   FOOTER
   ===================================================== */

async function loadFooter() {
    const container = document.getElementById("site-footer");
    if (!container) return;

    const footerURL = new URL("../components/footer.html", import.meta.url);

    try {
        const response = await fetch(footerURL);

        if (!response.ok) {
            throw new Error(`Cannot load footer.html: ${response.status}`);
        }

        container.innerHTML = await response.text();
    } catch (error) {
        console.error("Footer loading error:", error);
    }
}


/* =====================================================
   MENU INITIALIZATION
   ===================================================== */

function initializeMenu(menuRoot = document) {
    const toggle = menuRoot.querySelector(".menu-toggle");
    const menu = menuRoot.querySelector(".site-menu-panel");

    if (!menu) return;

    const mobileMenuQuery = window.matchMedia("(max-width: 640px)");
    const dropdowns = Array.from(
        menu.querySelectorAll(".site-menu-dropdown")
    );

    if (toggle) {
        toggle.type = "button";
        toggle.setAttribute("aria-controls", menu.id || "site-menu-panel");
    }

    /* -----------------------------------------------------
       DROPDOWN STATE
       ----------------------------------------------------- */

    function setDropdownState(dropdown, isOpen, { restoreFocus = false } = {}) {
        const button = dropdown.querySelector(".site-menu-dropdown-toggle");
        const content = dropdown.querySelector(".site-menu-dropdown-content");
        if (!button || !content) return;

        if (!content.id) {
            content.id = `site-menu-dropdown-${dropdowns.indexOf(dropdown) + 1}`;
        }

        button.type = "button";
        button.setAttribute("aria-controls", content.id);
        button.setAttribute("aria-expanded", String(isOpen));

        content.setAttribute("aria-hidden", String(!isOpen));

        // Remove closed dropdown links from keyboard navigation.
        content.inert = !isOpen;

        dropdown.classList.toggle("open", isOpen);

        if (!isOpen && restoreFocus && content.contains(document.activeElement)) {
            button.focus();
        }
    }

    function closeAllDropdowns(except = null, { restoreFocus = false } = {}) {
        dropdowns.forEach(dropdown => {
            if (dropdown !== except) {
                setDropdownState(dropdown, false, { restoreFocus });
            }
        });
    }

    dropdowns.forEach((dropdown, index) => {
        const button = dropdown.querySelector(".site-menu-dropdown-toggle");
        const content = dropdown.querySelector(".site-menu-dropdown-content");

        if (!button || !content) return;

        if (!content.id) {
            content.id = `site-menu-dropdown-${index + 1}`;
        }

        button.type = "button";
        button.setAttribute("aria-controls", content.id);

        setDropdownState(dropdown, false);

        // Arrow keys open the dropdown and focus its first or last link.
        button.addEventListener("keydown", event => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

            const links = content.querySelectorAll(
                "a[href], button:not(:disabled), [tabindex]:not([tabindex='-1'])"
            );

            if (!links.length) return;

            event.preventDefault();

            closeAllDropdowns(dropdown);
            setDropdownState(dropdown, true);

            (
                event.key === "ArrowDown"
                    ? links[0]
                    : links[links.length - 1]
            ).focus();
        });

        button.addEventListener("click", event => {
            event.stopPropagation();

            const shouldOpen = !dropdown.classList.contains("open");

            closeAllDropdowns(dropdown);
            setDropdownState(dropdown, shouldOpen);
        });
    });


    /* -----------------------------------------------------
       MOBILE MENU STATE
       ----------------------------------------------------- */

    function setMobileMenuOpen(isOpen, { returnFocus = false } = {}) {
        if (!toggle) return;

        const shouldOpen = mobileMenuQuery.matches && Boolean(isOpen);

        menu.classList.toggle("open", shouldOpen);
        toggle.classList.toggle("active", shouldOpen);

        toggle.setAttribute("aria-expanded", String(shouldOpen));

        toggle.setAttribute(
            "aria-label",
            shouldOpen ? "Close menu" : "Open menu"
        );

        // Hide the closed mobile navigation from assistive technology
        // and remove its contents from keyboard navigation.
        menu.setAttribute(
            "aria-hidden",
            String(mobileMenuQuery.matches && !shouldOpen)
        );

        menu.inert = mobileMenuQuery.matches && !shouldOpen;

        if (!shouldOpen) {
            closeAllDropdowns(null, { restoreFocus: false });
        }

        if (returnFocus) toggle.focus();
    }

    function syncMenuForViewport() {
        const hadMenuFocus = menu.contains(document.activeElement);
        const hadToggleFocus = document.activeElement === toggle;

        closeAllDropdowns();

        if (mobileMenuQuery.matches) {
            setMobileMenuOpen(false);

            if (hadMenuFocus) {
                toggle?.focus();
            }
        } else {
            // Desktop navigation remains visible.
            menu.classList.remove("open");
            menu.setAttribute("aria-hidden", "false");
            menu.inert = false;

            if (toggle) {
                toggle.classList.remove("active");
                toggle.setAttribute("aria-expanded", "false");
                toggle.setAttribute("aria-label", "Open menu");
            }

            if (hadToggleFocus) {
                const firstNavigationControl = menu.querySelector(
                    ".site-menu-dropdown-toggle, .site-menu-link, a[href]"
                );

                firstNavigationControl?.focus();
            }
        }
    }

    if (toggle) {
        toggle.addEventListener("click", () => {
            const isOpen =
                toggle.getAttribute("aria-expanded") === "true";

            setMobileMenuOpen(!isOpen);
        });
    }

    // Initialise accessible states for the current viewport.
    syncMenuForViewport();

    if (typeof mobileMenuQuery.addEventListener === "function") {
        mobileMenuQuery.addEventListener("change", syncMenuForViewport);
    } else {
        // Legacy Safari fallback.
        mobileMenuQuery.addListener(syncMenuForViewport);
    }


    /* -----------------------------------------------------
       CLICK OUTSIDE → CLOSE DROPDOWNS
       ----------------------------------------------------- */

    document.addEventListener("click", event => {
        dropdowns.forEach(dropdown => {
            if (!dropdown.contains(event.target)) {
                setDropdownState(dropdown, false);
            }
        });
    });


    /* -----------------------------------------------------
       KEYBOARD DISMISSAL
       ----------------------------------------------------- */

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;

        const openDropdown = dropdowns.find(dropdown =>
            dropdown.classList.contains("open")
        );

        if (openDropdown) {
            setDropdownState(openDropdown, false, {
                restoreFocus: true
            });

            return;
        }

        if (mobileMenuQuery.matches && menu.classList.contains("open")) {
            setMobileMenuOpen(false, {
                returnFocus: true
            });
        }
    });


    /* -----------------------------------------------------
       NAVIGATION LINK ACTIVATION
       ----------------------------------------------------- */

    menu.addEventListener("click", event => {
        const link = event.target.closest("a[href]");

        if (!link) return;

        closeAllDropdowns();

        if (mobileMenuQuery.matches) {
            setMobileMenuOpen(false);
        }
    });
}


/* =====================================================
   LOAD COMPONENTS
   ===================================================== */

loadMenu();
loadFooter();