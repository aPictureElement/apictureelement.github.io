async function loadMenu() {

    const container =
        document.getElementById("site-menu");

    console.log("In components.j, menu")

    if (!container) return;

    const menuURL = new URL(
        "../components/menu.html",
        import.meta.url
    );

    try {

        const response =
            await fetch(menuURL);

        if (!response.ok) {
            throw new Error(
                `Cannot load menu.html: ${response.status}`
            );
        }

        container.innerHTML =
            await response.text();

        initializeMenu();

    } catch (error) {

        console.error(
            "Menu loading error:",
            error
        );

    }
}


/* =====================================================
   FOOTER
   ===================================================== */

async function loadFooter() {
    console.log("In components.j, footer")

    const container =
        document.getElementById("site-footer");

    if (!container) return;

    const footerURL = new URL(
        "../components/footer.html",
        import.meta.url
    );

    try {

        const response =
            await fetch(footerURL);

        if (!response.ok) {
            throw new Error(
                `Cannot load footer.html: ${response.status}`
            );
        }

        container.innerHTML =
            await response.text();

    } catch (error) {

        console.error(
            "Footer loading error:",
            error
        );

    }
}


/* =====================================================
   MENU INITIALIZATION
   ===================================================== */

function initializeMenu() {

    const toggle =
        document.querySelector(".menu-toggle");

    const menu =
        document.querySelector(".site-menu-panel");


    /* =====================================================
       MOBILE MENU
       ===================================================== */

    if (toggle && menu) {const mobileMenuQuery = window.matchMedia("(max-width: 640px)");

function syncMenuAccessibility() {
    const isMobile = mobileMenuQuery.matches;
    const isOpen = toggle.getAttribute("aria-expanded") === "true";

    menu.setAttribute(
        "aria-hidden",
        String(isMobile && !isOpen)
    );

    if (!isMobile) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute(
    "aria-label",
    isOpen ? "Open menu" : "Close menu"
);

        menu.classList.remove("open");
        toggle.classList.remove("active");
    }
}

syncMenuAccessibility();

        toggle.addEventListener("click", () => {

            const isOpen =
                toggle.getAttribute(
                    "aria-expanded"
                ) === "true";


            toggle.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );


            menu.setAttribute(
                "aria-hidden",
                String(isOpen)
            );


            menu.classList.toggle(
                "open",
                !isOpen
            );


            toggle.classList.toggle(
                "active",
                !isOpen
            );

        });

    }


    /* =====================================================
       DROPDOWNS
       ===================================================== */

    const dropdowns =
        document.querySelectorAll(
            ".site-menu-dropdown"
        );


    dropdowns.forEach(dropdown => {

        const button =
            dropdown.querySelector(
                ".site-menu-dropdown-toggle"
            );

        const content =
            dropdown.querySelector(
                ".site-menu-dropdown-content"
            );


        if (!button || !content) return;


        button.addEventListener(
            "click",
            event => {

                event.stopPropagation();


                const isOpen =
                    dropdown.classList.contains(
                        "open"
                    );


                /* Close all other dropdowns */

                dropdowns.forEach(other => {

                    if (other !== dropdown) {

                        other.classList.remove(
                            "open"
                        );


                        const otherButton =
                            other.querySelector(
                                ".site-menu-dropdown-toggle"
                            );


                        if (otherButton) {

                            otherButton.setAttribute(
                                "aria-expanded",
                                "false"
                            );

                        }

                    }

                });


                /* Toggle current dropdown */

                dropdown.classList.toggle(
                    "open",
                    !isOpen
                );


                button.setAttribute(
                    "aria-expanded",
                    String(!isOpen)
                );

            }
        );

    });


    /* =====================================================
       CLICK OUTSIDE → CLOSE DROPDOWNS
       ===================================================== */

    document.addEventListener(
        "click",
        event => {

            dropdowns.forEach(dropdown => {

                if (!dropdown.contains(event.target)) {

                    dropdown.classList.remove(
                        "open"
                    );


                    const button =
                        dropdown.querySelector(
                            ".site-menu-dropdown-toggle"
                        );


                    if (button) {

                        button.setAttribute(
                            "aria-expanded",
                            "false"
                        );

                    }

                }

            });

        }
    );


    /* =====================================================
       RESIZE
       ===================================================== */

    window.addEventListener(
        "resize",
        () => {

            /*
             * Close dropdowns when resizing.
             */

            dropdowns.forEach(dropdown => {

                dropdown.classList.remove(
                    "open"
                );


                const button =
                    dropdown.querySelector(
                        ".site-menu-dropdown-toggle"
                    );


                if (button) {

                    button.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                }

            });

        }
    );

}


/* =====================================================
   LOAD COMPONENTS
   ===================================================== */

loadMenu();
loadFooter();