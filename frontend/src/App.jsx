import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import SoilHealth from "./pages/SoilHealth";
// import IrrigationAdvisor from "./pages/IrrigationAdvisor";
import FertilizerGuide from "./pages/FertilizerGuide";
import DiseaseDetection from "./pages/DiseaseDetection";
import Feature from "./pages/Feature";
import Signup from "./pages/SignUp";
import Login from "./pages/Login";
import { useAuthStore } from "./store/useAuthStore";
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import { Loader } from "lucide-react";
import i18n from "./lib/i18n.js";
import { axiosInstance } from "./lib/axios.js";

const App = () => {
  useEffect(() => {
    const currentLang = i18n.language;

    // If the language is not English, fetch the cached JSON from the backend
    const syncTranslations = async () => {
      if (currentLang !== "en") {
        try {
          // This hits your backend controller which serves the saved JSON
          const res = await axiosInstance.get(`/translate/${currentLang}`);
          
          // Inject the fetched translations into i18next
          i18n.addResourceBundle(currentLang, "translation", res.data, true, true);
          
          // Force a re-render to apply translations
          i18n.changeLanguage(currentLang);
        } catch (error) {
          console.error("Failed to sync translations on load:", error);
        }
      }
    };

    syncTranslations();
  }, []);
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  console.log({ authUser });

  if (isCheckingAuth && !authUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contactus" element={<ContactUs />} />
        <Route path="/soilhealth" element={authUser?<SoilHealth />:<Login />} />
        {/* <Route path="/irrigation" element={authUser?<IrrigationAdvisor />:<Login />} /> */}
        <Route path="/fertilizer" element={authUser?<FertilizerGuide />:<Login />} />
        <Route path="/disease" element={authUser?<DiseaseDetection />:<Login />} />
        <Route path="/features" element={authUser?<Feature />:<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
      <Toaster />
    </div>
  );
};

export default App;
