import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import banner from '../assets/Crops-Header2.png';
import SmartFarming from '../assets/SmartFarming.png';
import { Link } from 'react-router-dom'; 
import { useTranslation } from 'react-i18next';

gsap.registerPlugin(ScrollTrigger);

const AboutPage = () => {
  const { t, i18n } = useTranslation();
  const componentRef = useRef(null);

  useLayoutEffect(() => {
    // 1. Kill existing triggers to start fresh
    ScrollTrigger.getAll().forEach(st => st.kill());

    let ctx = gsap.context(() => {
      // 2. Force visibility immediately to prevent white screen hanging
      gsap.set([".animate-banner > *", ".animate-mission", ".animate-card"], { 
        clearProps: "all", 
        opacity: 1 
      });

      // 3. Small delay to allow i18next text rendering to settle the layout
      setTimeout(() => {
        // Banner Animation
        gsap.from(".animate-banner > *", { 
          opacity: 0, 
          y: 30, 
          duration: 0.8, 
          stagger: 0.2, 
          ease: 'power3.out' 
        });

        // Mission Animation
        gsap.from(".animate-mission", { 
          opacity: 0, 
          x: -50, 
          duration: 1, 
          ease: 'power3.out', 
          scrollTrigger: { 
            trigger: ".animate-mission", 
            start: "top 85%",
            toggleActions: "play none none none"
          } 
        });

        // Card Animation
        gsap.from(".animate-card", { 
          opacity: 0, 
          scale: 0.9, 
          duration: 1, 
          ease: 'power3.out', 
          scrollTrigger: { 
            trigger: ".animate-card", 
            start: "top 85%",
            toggleActions: "play none none none"
          } 
        });

        // 4. Refresh triggers after animations are set
        ScrollTrigger.refresh();
      }, 100); 

    }, componentRef);

    return () => ctx.revert();
  }, [i18n.language]); 

  return (
    <main ref={componentRef} key={i18n.language} className="font-sans min-h-screen">
      <section id="hero"
        className="relative h-[50vh] flex items-center justify-center text-white"
        style={{ backgroundImage: `url(${banner})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-black/80"></div>
        <div className="container mx-auto px-4 text-center relative z-10 animate-banner">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            {t("about_title")}
          </h1>
          <p className="mt-4 text-lg max-w-2xl mx-auto">
            {t("about_subtitle")}
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-10 md:py-20 px-5">
        <div className="container mx-auto px-4 flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <div className="lg:w-3/5 animate-mission">
            <h2 className="font-bold text-4xl text-gray-800 mb-6">
              {t("mission_title")}
            </h2>
            <div className="space-y-4 text-gray-700 leading-relaxed font-medium">
              <p>{t("mission_p1")}</p>
              <p>{t("mission_p2")}</p>
            </div>
            <Link 
              to="/features" 
              className="inline-block mt-8 bg-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-green-700 transition-colors duration-300 shadow-md hover:shadow-lg">
              {t("try_tools")}
            </Link>
          </div>

          <div className="lg:w-2/5 w-full animate-card">
            <div className="bg-gradient-to-br from-green-800 via-green-900 to-green-950 rounded-lg shadow-xl text-white overflow-hidden ">
              <div className='border-green-950'>
                <img 
                  src={SmartFarming} 
                  alt=""
                  className='w-full h-56 object-cover p-3 rounded-2xl'
                />
              </div>
              <div className="p-8 text-center">
                <h3 className="text-2xl font-semibold text-white mb-3">
                  {t("growing_together_title")}
                </h3>
                <p className="text-gray-300">
                  {t("growing_together_desc")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;