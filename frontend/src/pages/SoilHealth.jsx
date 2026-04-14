import { TestTube2, FlaskConical, HardHat } from 'lucide-react';
import Header2 from '../components/Header2';

const SoilHealthAnalyzerPage = () => {
  return (
    <main className="bg-gray-50 font-sans min-h-screen py-20 mt-10">
      <div className="container mx-auto px-4">
        <Header2 />
        
        <div className="text-center mt-10 mb-12">
          <div className="inline-block bg-orange-500 text-white p-4 rounded-full mb-4">
            <FlaskConical className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 tracking-tight flex items-center justify-center gap-3">
            <TestTube2 className="w-12 h-12 text-green-700" />
            Soil Health Analyzer
          </h1>
        </div>
        
        {/* ADDED: A flex wrapper that forces the badge to the center */}
        <div className="flex justify-center w-full">
          <div className="mt-4 inline-flex items-center gap-2 bg-yellow-100 text-yellow-800 px-6 py-3 rounded-full font-semibold border border-yellow-300 shadow-sm animate-pulse">
            <HardHat className="w-5 h-5" />
            <span>This page is currently under construction. Check back soon!</span>
          </div>
        </div>
        
      </div>
    </main>
  );
};

export default SoilHealthAnalyzerPage;