import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTranslation } from 'react-i18next'; // 1. Import hook

gsap.registerPlugin(ScrollTrigger);

const WhyChooseUs = () => {
  const { t, i18n } = useTranslation(); // 2. Initialize translation
  const componentRef = useRef(null);

  // Feature keys matching your JSON
  const features = [
    "feature_disease",
    "feature_market",
    "feature_recommendations",
    "feature_cost",
  ];

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      // Refresh ScrollTrigger to account for new text heights
      ScrollTrigger.refresh();

      gsap.from(".animate-left > *", {
        opacity: 0,
        x: -50,
        duration: 0.8,
        stagger: 0.15,
        scrollTrigger: {
          trigger: componentRef.current,
          start: "top 70%",
        }
      });

      gsap.from(".animate-right", {
        opacity: 0,
        scale: 0.9,
        duration: 1,
        scrollTrigger: {
          trigger: componentRef.current,
          start: "top 70%",
        }
      });
    }, componentRef);

    return () => ctx.revert();
  }, [i18n.language]); // 3. Re-run GSAP if language changes

  // Helper SVGs remain the same
  const CheckmarkIcon = () => (
    <svg className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
    </svg>
  );

  const AgriAILogo = () => (
    <svg className="w-16 h-16 mx-auto mb-4 text-green-500" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M50 10 C 27.9 10 10 27.9 10 50 C 10 72.1 27.9 90 50 90 C 72.1 90 90 72.1 90 50" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
      <path d="M40 70 Q 50 50 60 70" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
      <path d="M50 45 V 20" stroke="orange" strokeWidth="8" strokeLinecap="round" />
      <path d="M60 40 V 25" stroke="orange" strokeWidth="8" strokeLinecap="round" />
      <path d="M70 35 V 30" stroke="orange" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );

  return (
    <section ref={componentRef} className="bg-white px-5 py-5 font-sans">
      <div className="container mx-auto px-4 flex flex-col lg:flex-row gap-12 lg:gap-16 items-center">
        
        {/* Left Column: Text Content */}
        <div className="lg:w-1/2 animate-left">
          <h2 className="text-4xl font-bold text-gray-800 tracking-tight mb-4">
            {t("why_choose_title")} <span className='text-green-900'>Krishi Setu Assistant ?</span> 
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            {t("why_choose_desc")}
          </p>
          <ul className="space-y-4">
            {features.map((featureKey, index) => (
              <li key={index} className="flex items-start text-gray-700">
                <CheckmarkIcon />
                <span>{t(featureKey)}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Right Column: Stats Card */}
        <div className="lg:w-1/2 w-full py-5 h-[50vh] animate-right">
          <div className="bg-gradient-to-br from-green-800 via-green-900 to-green-950 p-8 rounded-lg shadow-xl border border-green-600 text-center text-white h-[45vh]">
            <AgriAILogo className="text-green-300" />
            <h3 className="text-2xl font-semibold mb-2">
              {t("join_thousands")}
            </h3>
            <p className="text-green-100 mb-8">
              {t("join_desc")}
            </p>
            <div className="flex justify-around">
              <div className="stat-item">
                <span className="block text-3xl font-bold text-white">4</span> 
                <span className="text-green-200">{t("stat_tools")}</span> 
              </div>
              <div className="stat-item">
                <span className="block text-3xl font-bold text-white">80-85%</span>
                <span className="text-green-200">{t("stat_accuracy")}</span>
              </div>
              <div className="stat-item">
                <span className="block text-3xl font-bold text-white">24/7</span>
                <span className="text-green-200">{t("stat_support")}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default WhyChooseUs;