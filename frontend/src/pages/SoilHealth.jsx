import { useEffect, useState, useCallback } from "react";
import { Droplets, FlaskConical } from "lucide-react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import Header2 from "../components/Header2";
import TabButton from "../components/TabButton";
import MoistureCard from "../components/MoistureCard";
import WeatherCard from "../components/WeatherCard";
import IrrigationCard from "../components/IrrigationCard";
import SoilCards from "../components/SoilCards";
import SoilHealthCard from "../components/SoilHealthCard";
import ICARTable from "../components/ICARTable";

const sensorData = {
  "Node 1": { temp: 28, humidity: 60 },
  "Node 2": { temp: 36, humidity: 35 },
  "Node 3": { temp: 30, humidity: 78 },
};

const AgriDashboardPage = () => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState("irrigation");

  // Sensor & Environment State
  const [moisture, setMoisture] = useState(0);
  const [espTemperature, setEspTemperature] = useState(0);
  const [moistureHistory, setMoistureHistory] = useState([]);
  const [sensorLoading, setSensorLoading] = useState(true);
  const [sensorError, setSensorError] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [selectedNode, setSelectedNode] = useState("Node 1");
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(0);

  // ─── Irrigation Logic ────────────────────────────────
  const getIrrigationAdvice = () => {
    const weather = weatherData?.condition;
    if (moisture < 30) {
      if (weather === "Rain") {
        return {
          status: t("status_rain_expected"),
          color: "text-blue-500",
          advice: t("advice_no_irrigation_rain"),
          amount: t("amount_wait_rainfall"),
        };
      }
      return {
        status: t("status_low_moisture"),
        color: "text-red-500",
        advice: t("advice_irrigation_required"),
        amount: t("amount_water_8_10"),
      };
    }
    if (moisture <= 70) {
      return {
        status: t("status_optimal_moisture"),
        color: "text-green-600",
        advice: t("advice_no_irrigation_needed"),
        amount: t("amount_maintain_level"),
      };
    }
    return {
      status: t("status_high_moisture"),
      color: "text-blue-500",
      advice: t("advice_avoid_irrigation"),
      amount: t("amount_drain_excess"),
    };
  };

  // ─── Soil Health Logic ──────────────────────────────
  const getSoilHealth = () => {
    if (temperature >= 20 && temperature <= 30 && humidity >= 40 && humidity <= 70) {
      return { status: t("status_healthy_soil"), color: "text-green-600", advice: t("advice_optimal") };
    }
    return { status: t("status_poor_condition"), color: "text-red-500", advice: t("advice_high_stress") };
  };

  const irrigationAdvice = !sensorLoading && !sensorError 
  ? getIrrigationAdvice() 
  : { status: t("loading"), advice: t("please_wait"), color: "text-gray-400" }
  const soilHealth = !sensorLoading && !sensorError 
  ? getSoilHealth() 
  : { status: t("loading"), advice: t("please_wait"), color: "text-gray-400" };

  // ... (Keep existing fetchSensorData, Weather, and Node effects)
  // ── Fetch ESP32 data from your backend
  const fetchSensorData = useCallback(async () => {
    try {
      const res = await axios.get("/api/moisture", { withCredentials: true });
      console.log("Sensor data:", res.data);
      setMoisture(res.data.current ?? 0);
      setEspTemperature(res.data.temperature ?? 0);
      setMoistureHistory(res.data.history ?? []);
      setSensorError(null);
    } catch (err) {
      console.error("Sensor fetch failed:", err);
      setSensorError("Could not reach sensor. Retrying...");
    } finally {
      setSensorLoading(false);
    }
  }, []);

  // ── Poll every 5s to match ESP32 send interval
  useEffect(() => {
    fetchSensorData();
    const interval = setInterval(fetchSensorData, 5000);
    return () => clearInterval(interval);
  }, [fetchSensorData]);

  // ── Fetch weather once on mount
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=12.9716&lon=77.5946&appid=${apiKey}&units=metric`
        );
        const data = await res.json();
        setWeatherData({
          temp: data.main.temp,
          humidity: data.main.humidity,
          condition: data.weather[0].main,
          description: data.weather[0].description,
          wind: data.wind.speed,
          city: data.name,
        });
      } catch (err) {
        console.error("Weather fetch failed:", err);
      }
    };
    fetchWeather();
  }, []);

  // ── Update soil node stats on selection change
  useEffect(() => {
    const data = sensorData[selectedNode];
    setTemperature(data.temp);
    setHumidity(data.humidity);
  }, [selectedNode]);

  return (
    <main key={i18n.language} className="bg-gray-50 min-h-screen py-20 mt-10">
      <div className="container mx-auto px-4">
        <Header2 />

        <div className="text-center mt-10 mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">{t("dashboard_title")}</h1>
          <p className="text-gray-500 mt-2 text-lg">{t("dashboard_subtitle")}</p>
        </div>

        {/* Tab Selection */}
        <div className="flex justify-center gap-4 mb-10">
          <TabButton active={activeTab === "irrigation"} onClick={() => setActiveTab("irrigation")} icon={Droplets} label={t("tab_irrigation")} color="bg-blue-500" />
          <TabButton active={activeTab === "soil"} onClick={() => setActiveTab("soil")} icon={FlaskConical} label={t("tab_soil")} color="bg-orange-500" />
        </div>

        {activeTab === "irrigation" && (
          <div>
            <div className="flex justify-end mb-2 pr-1">
              <span className="text-xs text-green-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />
                {t("sensor_live_status")}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <MoistureCard moisture={moisture} temperature={espTemperature} moistureHistory={moistureHistory} />
              <WeatherCard weatherData={weatherData} />
            </div>
            <IrrigationCard irrigationAdvice={irrigationAdvice} />
          </div>
        )}

        {activeTab === "soil" && (
          <>
            <div className="flex justify-center mb-8">
              <select value={selectedNode} onChange={(e) => setSelectedNode(e.target.value)} className="px-4 py-2 border rounded-lg">
                <option value="Node 1">{t("node_1")}</option>
                <option value="Node 2">{t("node_2")}</option>
                <option value="Node 3">{t("node_3")}</option>
              </select>
            </div>
            <SoilCards temperature={temperature} humidity={humidity} />
            <div className="mt-6">
              <SoilHealthCard soilHealth={soilHealth} />
            </div>
            <ICARTable />
          </>
        )}
      </div>
    </main>
  );
};

export default AgriDashboardPage;