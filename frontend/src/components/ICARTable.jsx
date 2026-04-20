import React from "react";
import { useTranslation } from "react-i18next"; // Added translation hook

const ICARTable = () => {
  const { t } = useTranslation();

  return (
    <div className="mt-8 bg-white p-6 rounded-2xl shadow-md border">
      <h4 className="text-lg font-semibold text-center mb-4 text-gray-800">
        {t("icar_reference_title")}
      </h4>

      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <div className="bg-green-50 p-4 rounded-xl text-center border border-green-100">
          <span className="font-bold text-green-700">
            {t("status_healthy_soil")}
          </span>
          <br />
          20–30°C
          <br />
          40–70%
        </div>

        <div className="bg-yellow-50 p-4 rounded-xl text-center border border-yellow-100">
          <span className="font-bold text-yellow-700">
            {t("status_moderate")}
          </span>
          <br />
          30–35°C
          <br />
          70–80%
        </div>

        <div className="bg-red-50 p-4 rounded-xl text-center border border-red-100">
          <span className="font-bold text-red-700">
            {t("status_poor_condition")}
          </span>
          <br />
          &gt;35°C
        </div>
      </div>
    </div>
  );
};

export default ICARTable;