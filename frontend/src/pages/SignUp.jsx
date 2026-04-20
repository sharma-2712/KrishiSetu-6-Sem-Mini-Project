import React, { useState } from "react";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next"; // 1. Added translation hook

import RightPanelSignup from "../components/RightPanelSignup";
import logo from "../assets/Logo.png";
import { useAuthStore } from "../store/useAuthStore";

const Signup = () => {
  const { t } = useTranslation(); // 2. Initialize translation
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [focusedInput, setFocusedInput] = useState(null);
  const [message, setMessage] = useState(null);
  const { signUp, isSigningUp } = useAuthStore();
  const Navigate = useNavigate();

  // Custom message modal
  const MessageModal = ({ message, onClose, type }) => {
    const modalClasses = `fixed inset-0 z-50 flex items-center justify-center p-4 ${
      type === "success" ? "bg-green-600/30" : "bg-red-600/30"
    } backdrop-blur-sm`;
    const cardClasses = `bg-gray-800 p-6 rounded-lg shadow-xl border-2 ${
      type === "success" ? "border-green-500" : "border-red-500"
    } text-white max-w-sm w-full space-y-4 text-center`;

    return (
      <div className={modalClasses}>
        <div className={cardClasses}>
          <p className="font-semibold">{message}</p>
          <button
            onClick={onClose}
            className="w-full bg-gray-700 hover:bg-gray-600 transition-colors py-2 rounded-lg"
          >
            {t("modal_ok")}
          </button>
        </div>
      </div>
    );
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setMessage({ text: t("err_name_required"), type: "error" });
      return false;
    }
    if (!formData.email.trim()) {
      setMessage({ text: t("err_email_required"), type: "error" });
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setMessage({ text: t("err_invalid_email"), type: "error" });
      return false;
    }
    if (!formData.password) {
      setMessage({ text: t("err_password_required"), type: "error" });
      return false;
    }
    if (formData.password.length < 6) {
      setMessage({ text: t("err_password_length"), type: "error" });
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setMessage({ text: t("err_password_mismatch"), type: "error" });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      const { confirmPassword: _, ...signUpData } = formData;
      try {
        await signUp(signUpData);
        Navigate("/");
      } catch (error) {
        console.error("Signup failed:", error);
        setMessage({
          text: error.message || t("err_generic_signup"),
          type: "error",
        });
      }
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCloseMessage = () => setMessage(null);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-[Inter] overflow-hidden">
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-8 relative bg-gray-900">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-900 to-green-900/20"></div>
        
        <div className="relative z-10 w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center space-x-3 mb-6">
              <img src={logo} alt="Krishi-Setu Logo" className="h-8 w-8 rounded-full" />
              <h1 className="text-2xl font-bold text-white">{t("app_name")}</h1>
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-white">{t("signup_title")}</h2>
              <p className="text-gray-400 text-base">{t("signup_subtitle")}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">{t("label_full_name")}</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-400" />
                <input
                  id="fullName"
                  type="text"
                  placeholder={t("placeholder_full_name")}
                  value={formData.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  onFocus={() => setFocusedInput("fullName")}
                  onBlur={() => setFocusedInput(null)}
                  className={`w-full bg-gray-800/60 border-2 ${focusedInput === "fullName" ? "border-green-500" : "border-gray-700"} rounded-xl px-11 py-3.5 text-white placeholder-gray-500 focus:outline-none transition-all duration-300 backdrop-blur-sm`}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">{t("label_email")}</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-400" />
                <input
                  id="email"
                  type="email"
                  placeholder={t("placeholder_email")}
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onFocus={() => setFocusedInput("email")}
                  onBlur={() => setFocusedInput(null)}
                  className={`w-full bg-gray-800/60 border-2 ${focusedInput === "email" ? "border-green-500" : "border-gray-700"} rounded-xl px-11 py-3.5 text-white placeholder-gray-500 focus:outline-none transition-all duration-300 backdrop-blur-sm`}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">{t("label_password")}</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("placeholder_create_password")}
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  onFocus={() => setFocusedInput("password")}
                  onBlur={() => setFocusedInput(null)}
                  className={`w-full bg-gray-800/60 border-2 ${focusedInput === "password" ? "border-green-500" : "border-gray-700"} rounded-xl px-11 py-3.5 text-white placeholder-gray-500 focus:outline-none transition-all duration-300 backdrop-blur-sm pr-12`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-400 p-1"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">{t("label_confirm_password")}</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-green-400" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={t("placeholder_confirm_password")}
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  onFocus={() => setFocusedInput("confirmPassword")}
                  onBlur={() => setFocusedInput(null)}
                  className={`w-full bg-gray-800/60 border-2 ${focusedInput === "confirmPassword" ? "border-green-500" : "border-gray-700"} rounded-xl px-11 py-3.5 text-white placeholder-gray-500 focus:outline-none transition-all duration-300 backdrop-blur-sm pr-12`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-400 p-1"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSigningUp}
              className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-500 hover:to-teal-500 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.01] disabled:scale-100 shadow-xl shadow-green-500/25 flex items-center justify-center space-x-2 mt-6"
            >
              {isSigningUp ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{t("btn_creating_account")}</span>
                </>
              ) : (
                <>
                  <span>{t("btn_create_account")}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* --- FOOTER NAVIGATION --- */}
          <div className="text-center space-y-6 mt-4">
            <div>
              <span className="text-gray-400">
                {t("already_have_account")}{" "}
                <Link to="/login" className="text-green-400 hover:text-green-300 font-medium transition-colors">
                  {t("sign_in_link")}
                </Link>
              </span>
            </div>

            <div className="pt-4 border-t border-gray-800/50">
              <Link
                to="/"
                className="inline-flex items-center space-x-2 text-sm text-gray-500 hover:text-green-400 transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
                <span>{t("back_to_home")}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <RightPanelSignup />

      {message && (
        <MessageModal
          message={message.text}
          onClose={handleCloseMessage}
          type={message.type}
        />
      )}
    </div>
  );
};

export default Signup;