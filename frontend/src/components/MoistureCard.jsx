import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useTranslation } from "react-i18next"; // Added translation hook

const MoistureCard = ({ moisture, moistureHistory, temperature }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        {t("soil_moisture_status_title")}
      </h3>

      <div className="flex justify-around mb-6 text-center">
        <div>
          <p className="text-5xl font-bold text-blue-600">{moisture}%</p>
          <p className="text-gray-500">{t("moisture_label")}</p>
        </div>
        <div>
          <p className="text-5xl font-bold text-orange-500">{temperature}°C</p>
          <p className="text-gray-500">{t("temperature_label")}</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={moistureHistory}>
          <CartesianGrid strokeDasharray="3 3" />
          {/* Note: dataKey "day" remains as is since it's a DB key, 
              but the Tooltip will show the translated labels */}
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip 
            labelFormatter={(value) => `${t("day_label")}: ${value}`} 
            formatter={(value) => [value, t("moisture_label")]}
          />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="#3b82f6" 
            strokeWidth={3} 
            dot={{ r: 4 }} 
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MoistureCard;