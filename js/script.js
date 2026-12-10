(() => {
    'use strict';

    const menu       = document.getElementById('menu');
    const titlebar   = document.getElementById('titlebar');
    const sidebar    = document.getElementById('sidebar');
    const content    = document.querySelector('.content');
    const btnMin     = document.getElementById('btn-min');
    const menuBody   = document.getElementById('menu-body');
    const statusbar  = document.getElementById('statusbar');
    const menuToggle = document.getElementById('menu-toggle');
    const tabs       = document.querySelectorAll('.tab[data-tab]');
    const panels     = document.querySelectorAll('.panel');
    const projectsPanel = document.getElementById('panel-projects');

    const MOBILE_BP = 800;
    const isMobile  = () => window.innerWidth <= MOBILE_BP;

    // ========== GPU-COMPOSITED DRAGGING (Desktop Only) ==========
    let posX     = 0;
    let posY     = 0;
    let dragging = false;
    let offsetX  = 0;
    let offsetY  = 0;
    let maxX     = 0;
    let maxY     = 0;
    let rafId    = 0;
    let pendingX = 0;
    let pendingY = 0;

    function applyPos(x, y) {
        posX = x;
        posY = y;
        menu.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    function centerMenu() {
        const w = menu.offsetWidth;
        const h = menu.offsetHeight;
        const x = Math.max(0, Math.round((window.innerWidth - w) / 2));
        const y = Math.max(0, Math.round((window.innerHeight - h) / 2));
        menu.classList.add('positioned');
        applyPos(x, y);
    }

    function clampPosition() {
        const x = Math.max(0, Math.min(window.innerWidth - menu.offsetWidth, posX));
        const y = Math.max(0, Math.min(window.innerHeight - menu.offsetHeight, posY));
        applyPos(x, y);
    }

    if (!isMobile()) {
        centerMenu();
    }

    titlebar.addEventListener('pointerdown', (e) => {
        if (isMobile() || e.button !== 0 || e.target.closest('.win-btn')) return;
        dragging = true;
        offsetX  = e.clientX - posX;
        offsetY  = e.clientY - posY;
        maxX     = Math.max(0, window.innerWidth - menu.offsetWidth);
        maxY     = Math.max(0, window.innerHeight - menu.offsetHeight);
        menu.classList.add('dragging');
        titlebar.setPointerCapture(e.pointerId);
    });

    titlebar.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        pendingX = Math.max(0, Math.min(maxX, e.clientX - offsetX));
        pendingY = Math.max(0, Math.min(maxY, e.clientY - offsetY));
        if (!rafId) {
            rafId = requestAnimationFrame(() => {
                rafId = 0;
                applyPos(pendingX, pendingY);
            });
        }
    });

    function endDrag() {
        if (!dragging) return;
        dragging = false;
        menu.classList.remove('dragging');
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
            applyPos(pendingX, pendingY);
        }
    }

    titlebar.addEventListener('pointerup', endDrag);
    titlebar.addEventListener('pointercancel', endDrag);

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
            resizeRaf = 0;
            if (isMobile()) {
                menu.classList.remove('positioned', 'dragging');
                menu.style.transform = '';
            } else if (!menu.classList.contains('positioned')) {
                centerMenu();
            } else {
                clampPosition();
            }
        });
    }, { passive: true });

    // ========== TAB SWITCHING ==========
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const targetId = 'panel-' + tab.dataset.tab;
            tabs.forEach((t) => t.classList.toggle('active', t === tab));
            panels.forEach((p) => p.classList.toggle('active', p.id === targetId));
            if (content) content.scrollTop = 0;

            if (isMobile() && sidebar.classList.contains('open')) {
                closeMobileMenu();
            }
        });
    });

    // ========== MINIMIZE (Desktop Only) ==========
    let minimized = false;

    btnMin.addEventListener('click', () => {
        minimized = !minimized;
        menu.classList.toggle('collapsed', minimized);
        menuBody.style.display  = minimized ? 'none' : 'flex';
        statusbar.style.display = minimized ? 'none' : 'flex';
        btnMin.textContent      = minimized ? '\u25A2' : '_';
        btnMin.setAttribute('aria-label', minimized ? 'Restore window' : 'Minimize window');
    });

    // ========== PROJECT MODULE TOGGLE (Event Delegation) ==========
    if (projectsPanel) {
        projectsPanel.addEventListener('click', (e) => {
            const head = e.target.closest('.module-head');
            if (!head) return;
            const mod = head.parentElement;
            const isOpen = mod.classList.toggle('open');
            head.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // ========== MOBILE MENU TOGGLE ==========
    function openMobileMenu() {
        sidebar.classList.add('open');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
        sidebar.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    menuToggle.addEventListener('click', () => {
        if (sidebar.classList.contains('open')) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });
})();
