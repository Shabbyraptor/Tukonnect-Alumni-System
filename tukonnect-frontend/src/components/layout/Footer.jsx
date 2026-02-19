import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-dark text-white">
      <div className="container py-5">
        <div className="row g-4">
          {/* Brand Section */}
          <div className="col-lg-6">
            <div className="d-flex align-items-center mb-3">
              <div className="bg-primary rounded-2 d-flex align-items-center justify-content-center me-2" 
                   style={{ width: '32px', height: '32px' }}>
                <span className="text-white fw-bold fs-5">T</span>
              </div>
              <span className="fs-4 fw-bold">Tukonnect</span>
            </div>
            <p className="text-light mb-4" style={{ maxWidth: '400px' }}>
              Connecting students, alumni, and professionals through events, mentorship, 
              job opportunities, and meaningful conversations.
            </p>
            <div className="d-flex gap-3">
              <a href="#" className="text-light text-decoration-none">
                <i className="bi bi-twitter fs-5"></i>
              </a>
              <a href="#" className="text-light text-decoration-none">
                <i className="bi bi-facebook fs-5"></i>
              </a>
              <a href="#" className="text-light text-decoration-none">
                <i className="bi bi-linkedin fs-5"></i>
              </a>
              <a href="#" className="text-light text-decoration-none">
                <i className="bi bi-pinterest fs-5"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-3">
            <h5 className="fw-semibold mb-3">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/events" className="text-light text-decoration-none">
                  Events
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/forum" className="text-light text-decoration-none">
                  Forum
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/jobs" className="text-light text-decoration-none">
                  Jobs
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/mentorships" className="text-light text-decoration-none">
                  Mentorships
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/chat" className="text-light text-decoration-none">
                  Chat
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="col-lg-3">
            <h5 className="fw-semibold mb-3">Support</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <a href="#" className="text-light text-decoration-none">
                  Help Center
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-light text-decoration-none">
                  Contact Us
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-light text-decoration-none">
                  Privacy Policy
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-light text-decoration-none">
                  Terms of Service
                </a>
              </li>
              <li className="mb-2">
                <a href="#" className="text-light text-decoration-none">
                  Community Guidelines
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-top border-secondary mt-4 pt-4">
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="text-light small mb-0">
                © 2025 Tukonnect. All rights reserved.
              </p>
            </div>
            <div className="col-md-6">
              <div className="d-flex gap-4 justify-content-md-end mt-3 mt-md-0">
                <a href="#" className="text-light small text-decoration-none">
                  Privacy
                </a>
                <a href="#" className="text-light small text-decoration-none">
                  Terms
                </a>
                <a href="#" className="text-light small text-decoration-none">
                  Cookies
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;