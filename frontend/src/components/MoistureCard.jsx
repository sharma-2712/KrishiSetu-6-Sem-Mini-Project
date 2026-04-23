import {
  LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, ResponsiveContainer
} from "recharts";
import { Droplets, Thermometer, Wind, Sun } from "lucide-react";

const MoistureCard = ({ moisture, temperature, humidity, airTemp, moistureHistory }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">
        🌱 Soil & Air Sensor
      </h3>

      {/* 4 value grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">

        {/* Soil Moisture */}
        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <Droplets className="mx-auto text-blue-500 mb-1" size={28} />
          <p className="text-3xl font-bold text-blue-600">{moisture}%</p>
          <p className="text-sm text-gray-500 mt-1">Soil Moisture</p>
        </div>

        {/* Soil Temperature */}
        <div className="bg-orange-50 rounded-xl p-4 text-center">
          <Thermometer className="mx-auto text-orange-500 mb-1" size={28} />
          <p className="text-3xl font-bold text-orange-500">{temperature}°C</p>
          <p className="text-sm text-gray-500 mt-1">Soil Temp</p>
        </div>

        {/* Air Humidity */}
        <div className="bg-cyan-50 rounded-xl p-4 text-center">
          <Wind className="mx-auto text-cyan-500 mb-1" size={28} />
          <p className="text-3xl font-bold text-cyan-600">{humidity}%</p>
          <p className="text-sm text-gray-500 mt-1">Air Humidity</p>
        </div>

        {/* Air Temperature */}
        <div className="bg-yellow-50 rounded-xl p-4 text-center">
          <Sun className="mx-auto text-yellow-500 mb-1" size={28} />
          <p className="text-3xl font-bold text-yellow-500">{airTemp}°C</p>
          <p className="text-sm text-gray-500 mt-1">Air Temp</p>
        </div>

      </div>

      {/* Chart */}
      <p className="text-sm font-medium text-gray-600 mb-2">Moisture History</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={moistureHistory}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" tick={{ fontSize: 10 }} />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Line
            dataKey="value"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            name="Moisture %"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MoistureCard;