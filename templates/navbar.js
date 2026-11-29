/**
 * COEP Tech DSAI Club - Global Navigation Web Component
 * Academic Year 2026-27 Redesign (Stage 1)
 */

class HeaderComp extends HTMLElement {
  connectedCallback() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    
    // Determine active nav key
    const isHome = currentPath === '' || currentPath === 'index.html';
    const isTeam = currentPath.startsWith('team');
    const isEvents = currentPath.startsWith('events') || currentPath === 'adk.html' || currentPath === 'njs.html' || currentPath === 'wbn.html';
    const isWork = currentPath === 'work.html';
    const isAlumni = currentPath === 'alumni.html';
    const isGallery = currentPath.startsWith('photoGallery');

    this.innerHTML = `
      <nav class="dsai-navbar" role="navigation" aria-label="Main Navigation">
        <div class="dsai-container dsai-navbar-inner">
          <a class="dsai-brand-group" href="index.html" aria-label="COEP Tech DSAI Club Home">
            <div class="dsai-brand-logos">
              <img src="logos/CoEP.png" alt="COEP Technological University Logo">
              <img src="logos/DSAI.jpeg" alt="DSAI Club Logo">
            </div>
            <div class="dsai-brand-text">
              <span class="dsai-brand-name">COEP DSAI</span>
              <span class="dsai-brand-sub">COEP Technological University</span>
            </div>
          </a>

          <button class="dsai-nav-toggle" type="button" aria-expanded="false" aria-label="Toggle navigation menu">
            <span></span>
            <span></span>
            <span></span>
          </button>

          <ul class="dsai-nav-menu" id="dsaiNavMenu">
            <li class="dsai-nav-item">
              <a class="dsai-nav-link ${isHome ? 'active' : ''}" href="index.html">Home</a>
            </li>
            <li class="dsai-nav-item">
              <a class="dsai-nav-link ${isTeam ? 'active' : ''}" href="team2023.html">Team</a>
            </li>
            <li class="dsai-nav-item">
              <a class="dsai-nav-link ${isEvents ? 'active' : ''}" href="events2023.html">Events</a>
            </li>
            <li class="dsai-nav-item">
              <a class="dsai-nav-link ${isWork ? 'active' : ''}" href="work.html">Work</a>
            </li>
            <li class="dsai-nav-item">
              <a class="dsai-nav-link ${isAlumni ? 'active' : ''}" href="alumni.html">Alumni</a>
            </li>
            <li class="dsai-nav-item">
              <a class="dsai-nav-link ${isGallery ? 'active' : ''}" href="photoGallery2.html">Gallery</a>
            </li>
          </ul>
        </div>
      </nav>
    `;

    // Mobile menu toggle functionality
    const toggleBtn = this.querySelector('.dsai-nav-toggle');
    const navMenu = this.querySelector('.dsai-nav-menu');

    if (toggleBtn && navMenu) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!this.contains(e.target) && navMenu.classList.contains('is-open')) {
          navMenu.classList.remove('is-open');
          toggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }
}

if (!customElements.get('header-comp')) {
  customElements.define('header-comp', HeaderComp);
}
