import React from "react";
import { Droplets, Droplet, HardHat } from "lucide-react";
import Header2 from "../components/Header2";

const SmartIrrigationAdvisorPage = () => {
  return (
    <main className="bg-gray-50 font-sans min-h-screen py-20 mt-10">
      <div className="container mx-auto px-4">
        <Header2 />
        
        <div className="text-center mt-20 mb-12 flex flex-col items-center justify-center h-[50vh]">
          {/* Icon */}
          <div className="inline-block bg-blue-500 text-white p-4 rounded-full mb-4">
            <Droplets className="w-8 h-8" />
          </div>
          
          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 tracking-tight flex items-center justify-center gap-3">
            <Droplet className="w-12 h-12 text-blue-600" />
            Smart Irrigation Advisor
          </h1>
          
          {/* Description */}
          <p className="mt-4 text-lg max-w-3xl mx-auto text-gray-600">
            Get personalized irrigation recommendations based on soil type,
            weather, and crop requirements.
          </p>

          {/* Under Construction Badge */}
          <div className="mt-10 inline-flex items-center gap-2 bg-yellow-100 text-yellow-800 px-6 py-3 rounded-full font-semibold border border-yellow-300 shadow-sm animate-pulse">
            <HardHat className="w-5 h-5" />
            <span>This page is currently under construction. Check back soon!</span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default SmartIrrigationAdvisorPage;