/**
 * COEP Tech DSAI Club - Global Footer Web Component
 * Academic Year 2026-27 Redesign (Stage 1)
 */

class FooterComp extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="dsai-footer" role="contentinfo" aria-label="Institutional Footer">
        <div class="dsai-container">
          <div class="dsai-footer-grid">
            
            <!-- Column 1: Institutional & Department Identity -->
            <div class="dsai-footer-brand">
              <h4>COEP Tech DSAI Club</h4>
              <p>The Data Science and Artificial Intelligence Club at COEP Technological University promotes interdisciplinary student research, machine learning training, competitive hackathons, and technical innovation.</p>
              
              <div class="dsai-footer-dept">
                <strong>Department of Computer Engineering and Information Technology</strong><br>
                COEP Technological University<br>
                Academic Complex, Wellesley Road, Shivajinagar, Pune 411005, Maharashtra, India
              </div>
            </div>

            <!-- Column 2: Quick Navigation Links -->
            <div class="dsai-footer-col">
              <h5>Quick Links</h5>
              <ul class="dsai-footer-links">
                <li><a href="index.html">Home</a></li>
                <li><a href="team2023.html">Team (2018–24)</a></li>
                <li><a href="events2023.html">Events & Workshops</a></li>
                <li><a href="work.html">Our Work & Publications</a></li>
                <li><a href="alumni.html">Alumni Network</a></li>
                <li><a href="photoGallery2.html">Photo Gallery</a></li>
              </ul>
            </div>

            <!-- Column 3: Official Channels & Socials -->
            <div class="dsai-footer-col">
              <h5>Connect With Us</h5>
              <p style="font-size: 13px; margin-bottom: 12px; color: #94A3B8;">Follow our official club channels for updates, event registrations, and publications:</p>
              
              <div class="dsai-social-row">
                <a class="dsai-social-btn" href="https://www.linkedin.com/company/dsaicoep/" target="_blank" rel="noopener noreferrer" aria-label="DSAI LinkedIn Organization">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                  </svg>
                </a>
                <a class="dsai-social-btn" href="https://github.com/coep-dsai" target="_blank" rel="noopener noreferrer" aria-label="COEP DSAI GitHub Organization">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/>
                  </svg>
                </a>
                <a class="dsai-social-btn" href="https://coepdsai.github.io/" target="_blank" rel="noopener noreferrer" aria-label="Official Technical Blog">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4zm12 16H6v-2h12v2zm0-4H6V6h12v10z"/>
                  </svg>
                </a>
                <a class="dsai-social-btn" href="https://www.instagram.com/dsai_coep/" target="_blank" rel="noopener noreferrer" aria-label="DSAI Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069M12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                  </svg>
                </a>
                <a class="dsai-social-btn" href="https://www.facebook.com/dsaicoep/" target="_blank" rel="noopener noreferrer" aria-label="DSAI Facebook">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a class="dsai-social-btn" href="mailto:dsaiclub@gmail.com" aria-label="DSAI Club Official Email">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                  </svg>
                </a>
              </div>

              <div style="margin-top: 18px;">
                <a href="https://www.coeptech.ac.in/" target="_blank" rel="noopener noreferrer" style="font-size: 12px; color: #94A3B8; text-decoration: underline;">
                  COEP Technological University Official Website ↗
                </a>
              </div>
            </div>

          </div>

          <!-- Bottom Bar -->
          <div class="dsai-footer-bottom">
            <span>&copy; 2018–2027 COEP Tech Data Science and Artificial Intelligence Club. All Rights Reserved.</span>
            <span>COEP Technological University, Pune</span>
          </div>
        </div>
      </footer>
    `;
  }
}

if (!customElements.get('footer-comp')) {
  customElements.define('footer-comp', FooterComp);
}
