import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Target, Heart, Leaf, Shield, Users, Award, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next'; // 1. Import hook

gsap.registerPlugin(ScrollTrigger);

const valuesData = [
  {
    icon: Target,
    titleKey: 'value_innovation_title',
    descKey: 'value_innovation_desc',
  },
  {
    icon: Heart,
    titleKey: 'value_farmer_title',
    descKey: 'value_farmer_desc',
  },
  {
    icon: Leaf,
    titleKey: 'value_sustainability_title',
    descKey: 'value_sustainability_desc',
  },
  {
    icon: Shield,
    titleKey: 'value_reliability_title',
    descKey: 'value_reliability_desc',
  },
];

const ValuesAndImpact = () => {
  const { t, i18n } = useTranslation(); // 2. Initialize translation
  const componentRef = useRef(null);

  useLayoutEffect(() => {
    // Clear triggers on language change to prevent layout issues
    ScrollTrigger.getAll().forEach(st => st.kill());

    let ctx = gsap.context(() => {
      // Animation for "Our Values" grid
      gsap.from(".values-grid", {
        opacity: 0,
        duration: 1.5,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: ".values-grid",
          start: "top 80%",
        },
      });

      // Standardizing layout refresh
      ScrollTrigger.refresh();
    }, componentRef);

    return () => ctx.revert();
  }, [i18n.language]); // 3. Re-run on language change

  return (
    <div ref={componentRef} key={i18n.language} className="font-sans">
      {/* Our Values Section */}
      <section className="py-12 bg-green-800">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            {t("values_title")}
          </h2>
          <p className="text-lg text-gray-100 max-w-2xl mx-auto mb-16">
            {t("values_subtitle")}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 values-grid">
            {valuesData.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.titleKey} className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm value-card">
                  <div className="w-16 h-16 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {t(value.titleKey)}
                  </h3>
                  <p className="text-gray-600">
                    {t(value.descKey)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ValuesAndImpact;