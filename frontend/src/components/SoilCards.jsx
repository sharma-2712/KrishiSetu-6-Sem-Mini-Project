import React from "react";
import { useTranslation } from "react-i18next"; // Added translation hook

const SoilCards = ({ temperature, humidity }) => {
  const { t } = useTranslation();

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white p-6 text-center shadow rounded-xl border border-gray-100">
        <p className="text-gray-500 font-medium uppercase tracking-wider text-sm mb-1">
          {t("temperature_label")}
        </p>
        <h2 className="text-3xl font-bold text-red-500">{temperature}°C</h2>
      </div>

      <div className="bg-white p-6 text-center shadow rounded-xl border border-gray-100">
        <p className="text-gray-500 font-medium uppercase tracking-wider text-sm mb-1">
          {t("humidity_label")}
        </p>
        <h2 className="text-3xl font-bold text-blue-500">{humidity}%</h2>
      </div>
    </div>
  );
};

export default SoilCards;