import React from "react";
import { useTranslation } from "react-i18next"; // Added translation hook

const SoilHealthCard = ({ soilHealth }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white p-8 rounded-xl shadow text-center border border-gray-100">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        {t("soil_health_status_title")}
      </h3>

      <p className={`text-3xl font-bold ${soilHealth.color}`}>
        {/* These strings are pre-translated in AgriDashboardPage logic */}
        {soilHealth.status}
      </p>

      <p className="mt-2 text-gray-600 font-medium">
        {soilHealth.advice}
      </p>
    </div>
  );
};

export default SoilHealthCard;