import React from "react";
import { useTranslation } from "react-i18next"; // Added translation hook

const IrrigationCard = ({ irrigationAdvice }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md text-center">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        {t("irrigation_recommendation_title")}
      </h3>

      <p className={`text-2xl font-bold ${irrigationAdvice.color}`}>
        {/* These strings are pre-translated in the parent component */}
        {irrigationAdvice.status}
      </p>

      <p className="mt-2 text-gray-700">
        {irrigationAdvice.advice}
      </p>

      <p className="mt-4 font-semibold text-blue-600">
        {irrigationAdvice.amount}
      </p>
    </div>
  );
};

export default IrrigationCard;