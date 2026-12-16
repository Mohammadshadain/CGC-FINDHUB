import React from 'react';
import { Link } from 'react-router-dom';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-deep-navy text-on-deep-navy py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-title text-[16px] font-semibold">CGC FINDHUB</p>
          <p className="text-[14px] opacity-80 mt-1">
            City Group of Colleges · Smart Lost &amp; Found Management Platform
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-[14px] opacity-90">
          <Link to="/lost-items" className="hover:underline">
            Lost Items
          </Link>
          <Link to="/found-items" className="hover:underline">
            Found Items
          </Link>
          <Link to="/how-it-works" className="hover:underline">
            How It Works
          </Link>
          <Link to="/about" className="hover:underline">
            About
          </Link>
          <Link to="/contact" className="hover:underline">
            Contact &amp; Help
          </Link>
          <Link to="/admin/login" className="hover:underline">
            Admin Login
          </Link>
          <span className="opacity-75">© 2026 City Group of Colleges</span>
        </div>
      </div>
    </footer>
  );
};
