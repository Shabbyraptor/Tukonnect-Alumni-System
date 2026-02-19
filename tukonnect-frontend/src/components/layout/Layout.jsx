import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import MediumNavbar from './MediumNavbar';

const Layout = () => {
  return (
    <div className="min-vh-100 d-flex flex-column bg-theme-secondary">
      <MediumNavbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <footer className="bg-primary text-white py-3 mt-auto" style={{ background: 'linear-gradient(135deg, var(--bs-primary-text-emphasis) 0%, var(--bs-primary) 100%)' }}>
        <div className="container">
          <div className="text-center">
            <p className="mb-0 small">
              © 2025 Tukonnect. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
