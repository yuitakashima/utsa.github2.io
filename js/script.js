// Navigation active state handler and page display
document.addEventListener('DOMContentLoaded', function() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.page');

    // Function to show only the current page
    function showCurrentPage() {
        const hash = window.location.hash || '#home';
        const targetId = hash.substring(1); // Remove the #

        // Announce Research page features to screen readers
        if (targetId === 'research') {
            const announcement = document.getElementById('research-announcement');
            if (announcement) {
                // Clear first, then add content after a brief delay for screen readers to pick it up
                announcement.textContent = '';
                setTimeout(() => {
                    announcement.textContent = 'This page displays current and past research projects. Use the filters below to narrow projects by research area or sort them alphabetically.';
                }, 100);
            }
        }

        // Special handling for home-contact - show home page and scroll to contact
        if (targetId === 'home-contact') {
            sections.forEach(section => {
                section.style.display = 'none';
            });
            const homeSection = document.getElementById('home');
            if (homeSection) {
                homeSection.style.display = 'block';
            }
            // Scroll to contact footer
            setTimeout(() => {
                const contactFooter = document.getElementById('home-contact');
                if (contactFooter) {
                    contactFooter.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);

            // Update active nav for Contact
            navItems.forEach(item => item.classList.remove('active'));
            const contactLink = document.querySelector(`.nav-item a[href="#home-contact"]`);
            if (contactLink) {
                contactLink.parentElement.classList.add('active');
            }
            return;
        }

        // Hide all sections
        sections.forEach(section => {
            section.style.display = 'none';
        });

        // Show only the targeted section
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.style.display = 'block';
            // Scroll to top of the page
            window.scrollTo(0, 0);
        }

        // Update active navigation
        navItems.forEach(item => item.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-item a[href="${hash}"]`);
        if (activeLink) {
            activeLink.parentElement.classList.add('active');
        }
    }

    // Update on page load
    showCurrentPage();

    // Update on hash change
    window.addEventListener('hashchange', showCurrentPage);

    // Add external link icons to all external links
    function addExternalLinkIcons() {
        const links = document.querySelectorAll('a[href^="http"]');
        links.forEach(link => {
            // Skip if it's a social media icon link (already has an icon)
            if (link.querySelector('i.fa, i.fab, i.fas')) {
                return;
            }

            // Check if icon already added
            if (!link.querySelector('.external-link-icon')) {
                const icon = document.createElement('i');
                icon.className = 'fas fa-external-link-alt external-link-icon';
                link.appendChild(icon);
            }
        });
    }

    // Add icons on page load
    addExternalLinkIcons();

    // Project card keyboard accessibility
    const projectLabels = document.querySelectorAll('.project-title');
    projectLabels.forEach(label => {
        // Make label focusable
        label.setAttribute('tabindex', '0');

        // Add keyboard event listener
        label.addEventListener('keydown', function(event) {
            // Toggle on Enter or Space key
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault(); // Prevent page scroll on Space

                // Get the associated checkbox
                const checkboxId = this.getAttribute('for');
                const checkbox = document.getElementById(checkboxId);

                if (checkbox) {
                    checkbox.checked = !checkbox.checked;
                }
            }
        });
    });

    // === Filter and Sort Functionality ===

    // Initialize on page load
    const totalCards = document.querySelectorAll('.project-card').length;
    if (document.getElementById('total-count')) {
        document.getElementById('total-count').textContent = totalCards;
        document.getElementById('visible-count').textContent = totalCards;
    }

    // Filter logic
    function applyFilters() {
        const selectedArea = document.getElementById('area-filter').value;
        const selectedSort = document.getElementById('sort-select').value;

        const allCards = document.querySelectorAll('.project-card');
        let visibleCount = 0;
        let currentVisible = 0;
        let pastVisible = 0;

        // Filter cards
        allCards.forEach(card => {
            const cardArea = card.getAttribute('data-area');
            const cardStatus = card.getAttribute('data-status');

            if (selectedArea === 'all' || cardArea === selectedArea) {
                card.style.display = ''; // Show card
                visibleCount++;
                if (cardStatus === 'current') currentVisible++;
                if (cardStatus === 'past') pastVisible++;
            } else {
                card.style.display = 'none'; // Hide card
            }
        });

        // Update results count
        document.getElementById('visible-count').textContent = visibleCount;

        // Show/hide empty state messages
        const currentEmpty = document.getElementById('current-empty');
        const pastEmpty = document.getElementById('past-empty');

        if (currentEmpty) {
            currentEmpty.style.display = (currentVisible === 0) ? 'block' : 'none';
        }
        if (pastEmpty) {
            pastEmpty.style.display = (pastVisible === 0) ? 'block' : 'none';
        }

        // Apply sort
        sortCards(selectedSort);
    }

    // Sort logic
    function sortCards(sortType) {
        const currentContainer = document.getElementById('current-projects-container');
        const pastContainer = document.getElementById('past-projects-container');

        if (currentContainer) sortContainer(currentContainer, sortType);
        if (pastContainer) sortContainer(pastContainer, sortType);
    }

    function sortContainer(container, sortType) {
        const cards = Array.from(container.querySelectorAll('.project-card'));

        cards.sort((a, b) => {
            if (sortType === 'alpha') {
                return a.getAttribute('data-title').localeCompare(b.getAttribute('data-title'));
            } else { // 'recent'
                return parseInt(a.getAttribute('data-order')) - parseInt(b.getAttribute('data-order'));
            }
        });

        cards.forEach(card => container.appendChild(card));
    }

    // Reset functionality
    function resetFilters() {
        document.getElementById('area-filter').value = 'all';
        document.getElementById('sort-select').value = 'recent';
        applyFilters();
    }

    // Event listeners
    const areaFilter = document.getElementById('area-filter');
    const sortSelect = document.getElementById('sort-select');
    const resetButton = document.getElementById('reset-filters');

    if (areaFilter) {
        areaFilter.addEventListener('change', applyFilters);
    }
    if (sortSelect) {
        sortSelect.addEventListener('change', applyFilters);
    }
    if (resetButton) {
        resetButton.addEventListener('click', resetFilters);
    }
});
