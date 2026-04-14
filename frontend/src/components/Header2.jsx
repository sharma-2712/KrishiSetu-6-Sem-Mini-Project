import React, { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";

import { useAuthStore } from "../store/useAuthStore";
import { useTranslation } from "react-i18next"; // Hooks for translation
import { MenuIcon, XIcon, UserIcon, LogOutIcon } from "../components/Icon";
import LanguagePicker from "./LanguagePicker";
import logo from '../assets/Logo.png';

const Header2 = () => {
    const { t, i18n } = useTranslation(); // Destructure t and i18n
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const location = useLocation();
    const { authUser, logout } = useAuthStore();
    
    const headerRef = useRef(null);
    const profileRef = useRef(null);
    const navRef = useRef(null);

    // Setup user data with translation for fallback
    const user = authUser?.email ? { email: authUser.email } : { email: t("guest_email") };

    // ✅ Links now use the t() function for dynamic translation
    const navLinks = [
        { name: t("features"), path: "/features" },
        { name: t("disease_detection"), path: "/disease" },
        { name: t("soil_health"), path: "/soilhealth" },
        { name: t("irrigation_advisor"), path: "/irrigation" },
        { name: t("fertilizer_guide"), path: "/fertilizer" },
    ];

    // Close profile dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const getLinkClassName = ({ isActive }) => {
        return `text-sm lg:text-base font-medium transition-colors duration-300 hover:text-green-200 ${
            isActive ? "text-white font-bold border-b-2 border-white" : "text-gray-100"
        }`;
    };

    return (
        <header ref={headerRef} className="fixed z-50 top-5 left-4 right-4 p-2 rounded-3xl bg-green-700 shadow-lg backdrop-blur-md">
            <div className="px-4 sm:px-6 flex items-center justify-between h-16">
                
                {/* Logo */}
                <NavLink to="/" className="flex items-center group space-x-3">
                    <img src={logo} alt="Logo" className="h-9 w-9 rounded-full border border-white/20" />
                    <span className="text-xl font-bold text-white hidden sm:block">Krishi Setu</span>
                </NavLink>

                {/* Desktop Nav */}
                <nav ref={navRef} className="hidden xl:flex items-center space-x-5">
                    {navLinks.map((link) => (
                        <NavLink key={link.path} to={link.path} className={getLinkClassName}>
                            {link.name}
                        </NavLink>
                    ))}
                </nav>

                {/* Right Side Actions */}
                <div className="flex items-center space-x-3">
                    {/* The LanguagePicker handles the actual locale switching logic */}
                    <LanguagePicker isScrolled={true} />

                    {/* --- User Profile Section --- */}
                    <div className="relative" ref={profileRef}>
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="flex items-center justify-center h-10 w-10 rounded-full bg-white text-green-700 hover:bg-green-50 transition-colors shadow-sm"
                        >
                            <UserIcon />
                        </button>

                        {/* Profile Dropdown Menu */}
                        {isProfileOpen && (
                            <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-2xl py-2 z-[60] border border-gray-100 animate-in fade-in zoom-in duration-200">
                                <div className="px-4 py-3 border-b border-gray-100">
                                    <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                                        {t("account_label")}
                                    </p>
                                    <p className="text-sm font-medium text-gray-800 truncate">{user.email}</p>
                                </div>
                                <button
                                    onClick={() => logout()}
                                    className="w-full flex items-center space-x-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    <LogOutIcon />
                                    <span className="font-semibold">{t("logout")}</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="xl:hidden p-2 text-white hover:bg-white/10 rounded-lg"
                    >
                        {isMobileMenuOpen ? <XIcon /> : <MenuIcon />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="xl:hidden absolute top-20 left-0 right-0 bg-green-800 rounded-2xl p-6 shadow-2xl mx-2">
                    <nav className="flex flex-col space-y-4">
                        {navLinks.map((link) => (
                            <NavLink 
                                key={link.path} 
                                to={link.path} 
                                onClick={() => setIsMobileMenuOpen(false)} 
                                className="text-white text-lg font-medium border-b border-white/10 pb-2"
                            >
                                {link.name}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            )}
        </header>
    );
};

export default Header2;