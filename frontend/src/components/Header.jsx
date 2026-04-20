import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MenuIcon, XIcon, ArrowRightIcon, UserIcon } from "./Icon"; 
import { useAuthStore } from "../store/useAuthStore"; // 1. Import your store
import logo from '../assets/Logo.png'
import LanguagePicker from "./languagePicker.jsx";

const Header = () => {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false); // Dropdown toggle state
  const location = useLocation();

  // 2. Extract state and logout action from Zustand
  const { authUser, logout } = useAuthStore();

  const headerRef = useRef(null);
  const logoRef = useRef(null);
  const navRef = useRef(null);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);

  const navLinks = [
    { name: t("home"), path: "/" },
    { name: t("features"), path: "/features" },
    { name: t("about"), path: "/about" },
    { name: t("contact"), path: "/contactus" },
  ];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => { setIsScrolled(!entry.isIntersecting); },
      { threshold: 0 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const handleLogout = async () => {
    await logout();
    setIsUserMenuOpen(false);
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed z-50 top-5 left-4 right-4 p-2 rounded-3xl transition-all duration-700 ${
          isScrolled ? "bg-green-700 shadow-lg" : "bg-black/80" 
        }`}
      >
        <div className="px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Logo */}
          <div ref={logoRef} className="flex items-center cursor-pointer group space-x-3">
            <img src={logo} alt="Logo" className="h-8 w-8 rounded-full" />
            <span className={`text-xl lg:text-2xl font-bold transition-colors duration-700 ${
              isScrolled ? "text-white" : "text-green-500"
            }`}>
              Krishi-Setu
            </span>
          </div>
          
          {/* Desktop Nav */}
          <nav ref={navRef} className="hidden md:flex items-center gap-3 space-x-6">
            {navLinks.map((link) => (
              <NavLink key={link.path} to={link.path} className="text-white hover:text-green-400">
                {link.name}
              </NavLink>
            ))}
          </nav>
          
          <div ref={buttonRef} className="flex items-center space-x-4">
            <LanguagePicker isScrolled={isScrolled} />
            
            {/* 3. Conditional Rendering based on authUser */}
            {authUser ? (
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className={`p-2 rounded-full border-2 transition-all duration-300 ${
                    isScrolled ? "border-white text-white" : "border-green-500 text-green-500"
                  } hover:scale-110 active:scale-95`}
                >
                  <UserIcon />
                </button>

                {/* Dropdown Box */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-4 w-56 bg-white rounded-2xl shadow-2xl py-3 text-black overflow-hidden transform origin-top-right transition-all">
                    <div className="px-4 py-2 border-b border-gray-100 mb-2">
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Profile</p>
                      <p className="text-sm font-semibold truncate">{authUser.email}</p>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors"
                    >
                      {t("logout")}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <NavLink
                to="/signup"
                className={`group flex items-center space-x-3 pl-4 pr-1 py-1 rounded-full transition-colors duration-700 ${
                  isScrolled ? "bg-white text-black" : "bg-green-600 text-white"
                }`}
              >
                <span className="font-semibold hidden sm:inline">{t("get_started")}</span> 
                <div className={`p-2 rounded-full ${isScrolled ? "bg-green-400 text-white" : "bg-white text-black"}`}>
                  <ArrowRightIcon />
                </div>
              </NavLink>
            )}

            {/* Mobile Toggle */}
            <div className={`rounded-full block md:hidden ${isScrolled ? "bg-black" : "bg-white"}`}>
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2">
                {isMenuOpen ? <XIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>
      </header>
      
      {/* 4. Mobile Menu Update */}
      <div className={`fixed inset-0 z-40 bg-black/90 transform transition-transform duration-700 ${isMenuOpen ? "translate-x-0" : "translate-x-full"} md:hidden`}>
        <div className="flex flex-col items-center justify-center h-full space-y-8 text-2xl font-bold text-white">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} onClick={() => setIsMenuOpen(false)}>
              {link.name}
            </NavLink>
          ))}
          
          {authUser ? (
            <button onClick={handleLogout} className="text-red-500">Logout</button>
          ) : (
            <NavLink to="/signup" onClick={() => setIsMenuOpen(false)} className="bg-white text-black px-8 py-3 rounded-full">
              {t("get_started")}
            </NavLink>
          )}
        </div>
      </div>
    </>
  );
};

export default Header;