import { useEffect, useState } from "react";
import { Droplets, Droplet } from "lucide-react";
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

const SmartIrrigationAdvisorPage = () => {
  const [moisture, setMoisture] = useState(0);
  const [history, setHistory] = useState([]);
  const [weather, setWeather] = useState("Loading...");

  // ✅ Static Soil Data + 🌦️ Weather API
  useEffect(() => {
    // Static moisture data
    const soilData = {
      current: 42,
      history: [
        { day: "Mon", value: 40 },
        { day: "Tue", value: 38 },
        { day: "Wed", value: 35 },
        { day: "Thu", value: 45 },
        { day: "Fri", value: 50 },
        { day: "Sat", value: 48 },
        { day: "Sun", value: 42 },
      ],
    };

    setMoisture(soilData.current);
    setHistory(soilData.history);

    // 🌦️ Fetch Weather
    const fetchWeather = async () => {
      try {
        const apiKey = import.meta.env.VITE_WEATHER_API_KEY; // 🔑 Store in .env
        // console.log("KEY:",apiKey); // 🔴 Replace with your key
        

        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=12.9716&lon=77.5946&appid=${apiKey}&units=metric`
        );

        const data = await res.json();

        setWeather(data.weather[0].main); // e.g., Rain, Clear
      } catch (err) {
        console.error(err);
        setWeather("Unavailable");
      }
    };

    fetchWeather();
  }, []);

  // 🌱 Smart Irrigation Logic
  const getAdvice = () => {
    if (moisture < 30) {
      if (weather === "Rain") {
        return {
          status: "Rain Expected",
          color: "text-blue-500",
          advice: "No irrigation needed 🌧️",
          amount: "Wait for rainfall",
        };
      }

      return {
        status: "Low Moisture",
        color: "text-red-500",
        advice: "Irrigation Required 💧",
        amount: "Water: 8–10 liters per sq.m",
      };
    }

    if (moisture <= 70) {
      return {
        status: "Optimal Moisture",
        color: "text-green-600",
        advice: "No Irrigation Needed ✅",
        amount: "Maintain current level",
      };
    }

    return {
      status: "High Moisture",
      color: "text-blue-500",
      advice: "Avoid Irrigation ⚠️",
      amount: "Drain excess water",
    };
  };

  const advice = getAdvice();

  return (
    <main className="bg-gray-50 min-h-screen py-20 mt-10">
      <div className="container mx-auto px-4">
        <Header2 />

        {/* Heading */}
        <div className="text-center mt-10 mb-12">
          <div className="inline-block bg-blue-500 text-white p-4 rounded-full mb-4">
            <Droplets className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 flex items-center justify-center gap-3">
            <Droplet className="w-12 h-12 text-blue-600" />
            Smart Irrigation Advisor
          </h1>
        </div>

        {/* MAIN GRID */}
        <div className="grid md:grid-cols-2 gap-8">

          {/* LEFT: Moisture + Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">
              Soil Moisture Status
            </h2>

            <div className="text-center mb-6">
              <h3 className="text-5xl font-bold text-blue-600">
                {moisture}%
              </h3>
              <p className="text-gray-500">Current Moisture</p>
            </div>

            {/* Weather */}
            <div className="text-center mb-4">
              <p className="text-gray-600">
                Weather:{" "}
                <span className="font-semibold text-gray-800">
                  {weather}
                </span>
              </p>
            </div>

            {/* Chart */}
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* RIGHT: Advice */}
          <div className="bg-white p-8 rounded-2xl shadow-md flex flex-col justify-center items-center text-center">
            <h2 className="text-xl font-semibold mb-6 text-gray-700">
              Irrigation Recommendation
            </h2>

            <h3 className={`text-3xl font-bold ${advice.color}`}>
              {advice.status}
            </h3>

            <p className="mt-4 text-gray-600 text-lg">
              {advice.advice}
            </p>

            <div className="mt-6 bg-blue-50 border border-blue-200 px-6 py-4 rounded-xl">
              <p className="text-lg font-semibold text-blue-700">
                {advice.amount}
              </p>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
};

export default SmartIrrigationAdvisorPage;