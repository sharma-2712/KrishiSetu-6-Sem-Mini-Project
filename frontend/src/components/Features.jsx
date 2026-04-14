import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Camera, TestTube2, Droplets, BookOpen, BrainCircuit } from 'lucide-react';
import { useTranslation } from 'react-i18next';

gsap.registerPlugin(ScrollTrigger);

const featuresData = [
  {
    icon: Camera,
    titleKey: 'tool_disease_title',
    descKey: 'tool_disease_desc',
    theme: { bg: 'bg-red-100', text: 'text-red-600' },
    linkId: 'disease', 
  },
  {
    icon: TestTube2,
    titleKey: 'tool_soil_title',
    descKey: 'tool_soil_desc',
    theme: { bg: 'bg-green-100', text: 'text-green-600' },
    linkId: 'soilhealth',
  },
  {
    icon: Droplets,
    titleKey: 'tool_irrigation_title',
    descKey: 'tool_irrigation_desc',
    theme: { bg: 'bg-blue-100', text: 'text-blue-600' },
    linkId: 'irrigation',
  },
  {
    icon: BookOpen,
    titleKey: 'tool_guide_title',
    descKey: 'tool_guide_desc',
    theme: { bg: 'bg-orange-100', text: 'text-orange-600' },
    linkId: 'fertilizer',
  }
];

const FeaturesPage = () => {
  const { t, i18n } = useTranslation();
  const componentRef = useRef(null);

  useLayoutEffect(() => {
    // Kill existing triggers to prevent overlap
    ScrollTrigger.getAll().forEach(t => t.kill());

    let ctx = gsap.context(() => {
      // 1. Ensure everything is visible immediately to prevent white screen
      gsap.set(".feature-card", { clearProps: "all", opacity: 1 });

      // 2. Small delay to allow translation layout shifts to settle
      setTimeout(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ".features-grid",
            start: "top 90%", 
            toggleActions: "play none none none"
          }
        });

        tl.fromTo(".feature-card", 
          { opacity: 0, y: 30 },
          { 
            opacity: 1, 
            y: 0, 
            duration: 0.5, 
            stagger: 0.1, 
            ease: 'power2.out',
            onComplete: () => ScrollTrigger.refresh()
          }
        );
      }, 100);
    }, componentRef);

    return () => ctx.revert();
  }, [i18n.language]); 

  return (
    <div ref={componentRef} key={i18n.language} className="bg-gray-50 font-sans min-h-screen">
      <section className="container mx-auto px-4 py-20 md:py-24 mt-10">
        
        <div className="text-center mb-16 animate-header">
          <BrainCircuit className="h-12 w-12 mx-auto text-green-600 mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 tracking-tight">
            {t("explore_tools_title")}
          </h1>
          <p className="mt-4 text-lg max-w-3xl mx-auto text-gray-600">
            {t("explore_tools_desc")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto features-grid">
          {featuresData.map((feature) => {
            const Icon = feature.icon;
            return (
              <div 
                key={feature.titleKey} 
                className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-2 transition-all duration-300 group feature-card"
              >
                <div className={`w-14 h-14 flex items-center justify-center rounded-lg mb-6 ${feature.theme.bg}`}>
                  <Icon className={`w-7 h-7 ${feature.theme.text}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {t(feature.titleKey)}
                </h3>
                <p className="text-gray-600 mb-6">
                  {t(feature.descKey)}
                </p>
                <a href={`/${feature.linkId}`} className={`font-semibold ${feature.theme.text} flex items-center`}>
                  {t("try_now")}
                  <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
                </a>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default FeaturesPage;