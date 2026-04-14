import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { axiosInstance } from "../lib/axios.js";
import googleTranslateLogo from "../assets/google_translate.png";

const LanguagePicker = ({ isScrolled }) => {
  const { i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  
  // 1. Create a ref for the entire picker container
  const pickerRef = useRef(null);

  const languages = [
    { code: "en", label: "English" },
    { code: "hi", label: "हिन्दी" },
    { code: "te", label: "తెలుగు" },
    { code: 'kn', label: 'ಕನ್ನಡ' },
  ];

  // 2. Add Click Outside Logic
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleTranslate = async (langCode) => {
    setIsOpen(false);
    if (i18n.language === langCode) return;

    setLoading(true);
    try {
      if (!i18n.hasResourceBundle(langCode, "translation")) {
        const response = await axiosInstance.get(`/translate/${langCode}`);
        i18n.addResourceBundle(langCode, "translation", response.data, true, true);
      }
      await i18n.changeLanguage(langCode);
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    // 3. Attach the ref here
    <div ref={pickerRef} className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-2 py-1.5 rounded-full transition-all duration-700 ${
          isScrolled 
            ? "hover:bg-white/20 text-white" 
            : "hover:bg-green-600/10 text-green-700"
        }`}
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <img 
            src={googleTranslateLogo} 
            alt="Translate" 
            className="w-6 h-6 object-contain"
          />
        )}
        
        {/* Hide language code on small screens to maintain a clean mobile navbar */}
        <span className="hidden lg:block text-xs font-bold uppercase tracking-wider">
          {i18n.language}
        </span>

        <ChevronDown 
          className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-40 origin-top-right rounded-xl bg-white shadow-2xl ring-1 ring-black/10 z-50 overflow-hidden border border-gray-200">
          <div className="py-1">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleTranslate(lang.code)}
                className={`block w-full text-left px-4 py-3 text-sm transition-all duration-200 ${
                  i18n.language === lang.code 
                    ? "bg-green-600 text-white font-bold" 
                    : "text-gray-900 hover:bg-green-500 hover:text-white"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguagePicker;