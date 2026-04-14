import React from 'react';
import { useTranslation } from 'react-i18next'; // 1. Import the hook
import farmingVideo from '/Bg_Video.mp4'; 

const Hero = () => {
  const { t } = useTranslation(); // 2. Initialize the translation function

  return (
    <section id="hero" className="relative h-screen flex items-center justify-center text-center text-white font-poppins overflow-hidden">
      <video
        className="absolute top-0 left-0 w-full h-screen object-cover z-0"
        src={farmingVideo}
        autoPlay
        loop
        muted
        playsInline
      >
        Your browser does not support the video tag.
      </video>

      {/* Overlay */}
      <div className="absolute top-0 left-0 w-full h-screen bg-black/80 bg-opacity-90 z-10"></div>

      <div className="relative z-20 max-w-4xl px-4">
        {/* 3. Wrap all text in the t() function */}
        <h1 className="text-4xl md:text-6xl font-bold mb-2 text-green-400">
          {t("smart_farming")}
        </h1>
        
        <h2 className="text-2xl md:text-3xl font-medium text-primary-green mb-4">
          {t("farming_assistant")}
        </h2>
        
        <p className="text-lg md:text-xl mb-8 text-gray-100">
          {t("hero_description")}
        </p>
        
        <button className="bg-green-950 text-primary-green font-semibold py-3 px-8 rounded-full border-2 border-white hover:bg-transparent hover:text-green-400 transition-all duration-300">
          {t("get_started")}
        </button>
      </div>
    </section>
  );
};

export default Hero;