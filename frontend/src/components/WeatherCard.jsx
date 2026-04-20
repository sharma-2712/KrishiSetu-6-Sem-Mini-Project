import React from "react";
import { useTranslation } from "react-i18next"; // Import translation hook

const WeatherCard = ({ weatherData }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border text-center">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        {t("weather_condition_title")}
      </h3>

      {!weatherData ? (
        <p className="text-gray-400">{t("loading")}</p>
      ) : (
        <>
          <p className="text-gray-500">
            {/* Translate city name if available in locales */}
            {t(weatherData.city, { defaultValue: weatherData.city })}
          </p>
          <p className="text-5xl font-bold text-blue-600 mt-2">
            {weatherData.temp}°C
          </p>
          <p className="text-xl font-semibold mt-2">
            {/* Translate weather condition (e.g., Rain, Clear) */}
            {t(weatherData.condition, { defaultValue: weatherData.condition })}
          </p>
          <p className="text-gray-500 text-sm">
            {/* Translate description (e.g., light rain) */}
            {t(weatherData.description, { defaultValue: weatherData.description })}
          </p>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-blue-50 p-4 rounded-xl font-bold">
              {t("humidity_label")}💧 {weatherData.humidity}%
            </div>
            <div className="bg-green-50 p-4 rounded-xl font-bold">
              {t("wind_speed_label")} 🌬 {weatherData.wind} m/s
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WeatherCard;