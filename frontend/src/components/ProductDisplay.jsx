import React from 'react';
import { ExternalLink, Calendar, Droplets, AlertTriangle, Beaker, FlaskConical } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// Individual Product Item Component
// Inside ProductItem.jsx
const ProductItem = ({ item }) => {
  const { t } = useTranslation();

  return (
    <div className="p-4 bg-gray-50 rounded-md border-l-4 border-green-500 mb-4">
      {/* 1. Translate Product Name */}
      <p className="font-semibold text-gray-700 text-lg">
        {t(item.name, { defaultValue: item.name })}
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div className="flex items-center text-sm text-gray-600">
          <Calendar className="w-4 h-4 mr-2 text-blue-500" />
          <span>
            <strong>{t("label_stage")}:</strong>{" "}
            {/* 2. Translate Stage Value */}
            {t(item.stage || item.target, { defaultValue: item.stage || item.target })}
          </span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Droplets className="w-4 h-4 mr-2 text-orange-500" />
          <span>
            <strong>{t("label_dosage")}:</strong>{" "}
            {/* 3. Translate Dosage Value */}
            {t(item.dosage, { defaultValue: item.dosage })}
          </span>
        </div>
      </div>
      
      <div className="flex items-start text-sm text-gray-600">
        <AlertTriangle className="w-4 h-4 mr-2 text-yellow-500 mt-0.5" />
        <span>
          <strong>{t("label_notes")}:</strong>{" "}
          {/* 4. Translate the Notes sentences */}
          {t(item.notes, { defaultValue: item.notes })}
        </span>
      </div>
    </div>
  );
};
// Result Card Component (Fertilizer/Pesticide Cards)
const ResultCard = ({ title, data, icon: Icon }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white p-6 rounded-lg border shadow-sm">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
        <Icon className="w-6 h-6 mr-3 text-green-600" />
        {/* Dynamic translation for "Fertilizer Recommendations" or "Pesticide Recommendations" */}
        {t(`${title.toLowerCase()}_recommendations`)}
      </h3>
      <div className="space-y-4">
        {data.map((item, index) => (
          <ProductItem key={index} item={item} index={index} />
        ))}
      </div>
    </div>
  );
};

// Product Results Display Component
const ProductResults = ({ searchResults }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      <ResultCard 
        title="Fertilizer" 
        data={searchResults.data.fertilizers} 
        icon={Beaker} 
      />
      
      <ResultCard 
        title="Pesticide" 
        data={searchResults.data.pesticides} 
        icon={FlaskConical} 
      />
    </div>
  );
};

export { ProductItem, ResultCard, ProductResults };