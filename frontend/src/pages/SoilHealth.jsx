import { useState, useEffect } from "react";
import { TestTube2, FlaskConical } from "lucide-react";
import Header2 from "../components/Header2";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const SoilHealthAnalyzerPage = () => {
  const [selectedNode, setSelectedNode] = useState("Node 1");
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(0);
  const [history, setHistory] = useState([]);

  // ✅ Multi-node dummy data
  const sensorData = {
    "Node 1": {
      temp: 28,
      humidity: 60,
      history: [
        { day: "Mon", temp: 26, humidity: 55 },
        { day: "Tue", temp: 27, humidity: 58 },
        { day: "Wed", temp: 29, humidity: 62 },
        { day: "Thu", temp: 30, humidity: 65 },
        { day: "Fri", temp: 28, humidity: 60 },
      ],
    },
    "Node 2": {
      temp: 36,
      humidity: 35,
      history: [
        { day: "Mon", temp: 34, humidity: 38 },
        { day: "Tue", temp: 35, humidity: 36 },
        { day: "Wed", temp: 37, humidity: 34 },
        { day: "Thu", temp: 38, humidity: 33 },
        { day: "Fri", temp: 36, humidity: 35 },
      ],
    },
    "Node 3": {
      temp: 30,
      humidity: 78,
      history: [
        { day: "Mon", temp: 29, humidity: 75 },
        { day: "Tue", temp: 30, humidity: 80 },
        { day: "Wed", temp: 31, humidity: 82 },
        { day: "Thu", temp: 30, humidity: 78 },
        { day: "Fri", temp: 30, humidity: 78 },
      ],
    },
  };

  useEffect(() => {
    const data = sensorData[selectedNode];
    setTemperature(data.temp);
    setHumidity(data.humidity);
    setHistory(data.history);
  }, [selectedNode]);

  // 🌱 ICAR-based logic
  const getSoilHealth = () => {
    if (temperature >= 20 && temperature <= 30 && humidity >= 40 && humidity <= 70) {
      return {
        status: "Healthy Soil ✅",
        color: "text-green-600",
        advice: "Optimal conditions for crop growth 👍",
      };
    }

    if (
      (temperature > 30 && temperature <= 35) ||
      (humidity > 70 && humidity <= 80)
    ) {
      return {
        status: "Moderate ⚠️",
        color: "text-yellow-500",
        advice: "Monitor conditions, slight stress possible ⚠️",
      };
    }

    return {
      status: "Poor Condition ❌",
      color: "text-red-500",
      advice: "High stress risk. Adjust environmental conditions 🚨",
    };
  };

  const health = getSoilHealth();

  return (
    <main className="bg-gray-50 min-h-screen py-20 mt-10">
      <div className="container mx-auto px-4">
        <Header2 />

        {/* Heading */}
        <div className="text-center mt-10 mb-12">
          <div className="inline-block bg-orange-500 text-white p-4 rounded-full mb-4">
            <FlaskConical className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 flex items-center justify-center gap-3">
            <TestTube2 className="w-12 h-12 text-green-700" />
            Soil Health Analyzer
          </h1>
        </div>

        {/* Node Selector */}
        <div className="flex justify-center mb-8">
          <select
            value={selectedNode}
            onChange={(e) => setSelectedNode(e.target.value)}
            className="px-4 py-2 border rounded-lg shadow"
          >
            <option>Node 1</option>
            <option>Node 2</option>
            <option>Node 3</option>
          </select>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h2>Temperature</h2>
            <h3 className="text-4xl font-bold text-red-500">{temperature}°C</h3>
          </div>

          <div className="bg-white p-6 rounded-xl shadow text-center">
            <h2>Humidity</h2>
            <h3 className="text-4xl font-bold text-blue-500">{humidity}%</h3>
          </div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="mb-4">Temperature Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line dataKey="temp" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="mb-4">Humidity Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line dataKey="humidity" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Soil Health */}
        <div className="bg-white p-8 rounded-xl shadow text-center">
          <h2 className="text-xl font-semibold mb-4">Soil Health Status</h2>

          <h3 className={`text-3xl font-bold ${health.color}`}>
            {health.status}
          </h3>

          <p className="mt-4 text-gray-600">{health.advice}</p>

          {/* ICAR Threshold Display */}
          <div className="mt-8 bg-white p-6 rounded-2xl shadow-md border">
  <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
    ICAR Reference Ranges
  </h3>

  <div className="grid md:grid-cols-3 gap-4 text-sm">

    {/* Optimal */}
    <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-center">
      <h4 className="font-semibold text-green-700 mb-1">Healthy ✅</h4>
      <p className="text-gray-600">
        20–30°C <br /> 40–70% humidity
      </p>
    </div>

    {/* Moderate */}
    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-center">
      <h4 className="font-semibold text-yellow-700 mb-1">Moderate ⚠️</h4>
      <p className="text-gray-600">
        30–35°C <br /> 70–80% humidity
      </p>
    </div>

    {/* Poor */}
    <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-center">
      <h4 className="font-semibold text-red-700 mb-1">Poor ❌</h4>
      <p className="text-gray-600">
        &gt;35°C <br /> Extreme humidity
      </p>
    </div>

  </div>

  {/* Info note */}
  <div className="mt-4 text-center text-xs text-gray-500">
    Based on ICAR agricultural environmental guidelines
  </div>
</div>
        </div>
      </div>
    </main>
  );
};

export default SoilHealthAnalyzerPage;