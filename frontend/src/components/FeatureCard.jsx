import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTranslation } from 'react-i18next';

gsap.registerPlugin(ScrollTrigger);

const toolsData = [
  { 
    icon: '📷', 
    bgColor: 'bg-green-100', 
    iconColor: 'text-green-600', 
    titleKey: 'tool_disease_title',
    descKey: 'tool_disease_desc' 
  },
  { 
    icon: '🌾', 
    bgColor: 'bg-orange-100', 
    iconColor: 'text-orange-600', 
    titleKey: 'tool_soil_title', 
    descKey: 'tool_soil_desc' 
  },
  { 
    icon: '💧', 
    bgColor: 'bg-blue-100', 
    iconColor: 'text-blue-600', 
    titleKey: 'tool_irrigation_title', 
    descKey: 'tool_irrigation_desc' 
  },
  { 
    icon: '📗', 
    bgColor: 'bg-teal-100', 
    iconColor: 'text-teal-600', 
    titleKey: 'tool_guide_title', 
    descKey: 'tool_guide_desc' 
  }
];

const FarmingTools = () => {
  const { t, i18n } = useTranslation();
  const componentRef = useRef(null);

 

 useLayoutEffect(() => {
    // Safety check: if translation hasn't loaded yet, don't hide the cards
    if (t("tools_section_title") === "tools_section_title") return;

    let ctx = gsap.context(() => {
      // 1. Force ScrollTrigger to recalculate everything
      ScrollTrigger.refresh();

      // 2. Header Animation
      gsap.from('.section-header', {
        opacity: 0,
        y: 20,
        duration: 0.5,
        scrollTrigger: {
          trigger: '.section-header',
          start: 'top 95%', // Starts earlier to ensure it's seen
          toggleActions: 'play none none none',
        },
      });

      // 3. Cards Animation - We use "fromTo" to guarantee an end state
      gsap.fromTo('.tool-card', 
        { opacity: 0, y: 30 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.6, 
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.tools-grid',
            start: 'top 90%',
            toggleActions: 'play none none none',
          }
        }
      );
    }, componentRef);

    return () => ctx.revert();
  }, [i18n.language, t]); // Re-run whenever language or translation function changes

  return (
    <section ref={componentRef} className="bg-white py-16 font-sans farming-tools-section">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 section-header">
          <h2 className="text-4xl font-bold text-gray-800 tracking-tight">
            {t("tools_section_title")}
          </h2>
          <p className="mt-4 text-lg max-w-3xl mx-auto text-gray-600">
            {t("tools_section_subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto tools-grid">
          {toolsData.map((tool) => (
            <div 
              key={tool.titleKey} 
              // Added opacity-0 as a base class. 
              // GSAP will animate it to 1, but this prevents "flashing"
              className="bg-gray-50 p-8 rounded-xl border border-green-900 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group tool-card will-change-transform"
            >
              <div className={`w-14 h-14 flex items-center justify-center rounded-lg mb-6 ${tool.bgColor}`}>
                <span className={`text-2xl ${tool.iconColor}`}>{tool.icon}</span>
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {t(tool.titleKey)}
              </h3>
              <p className="text-gray-600 mb-6">
                {t(tool.descKey)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FarmingTools;