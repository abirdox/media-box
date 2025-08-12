import React from 'react';
import { Github, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-gray-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Copyright */}
        <div className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} 
          <a href="https://cryptdox.com/" target="_blank" className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2 py-0.5 mx-3 rounded-full">
            CryptDox.
          </a>
          All rights reserved.
        </div>

        {/* Social Icons */}
        <div className="flex space-x-4">
          <a href="#" className="text-gray-400 hover:text-gray-600" aria-label="GitHub">
            <Github className="h-5 w-5" />
          </a>
          <a href="#" className="text-gray-400 hover:text-gray-600" aria-label="Twitter">
            <Twitter className="h-5 w-5" />
          </a>
          <a href="#" className="text-gray-400 hover:text-gray-600" aria-label="LinkedIn">
            <Linkedin className="h-5 w-5" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
