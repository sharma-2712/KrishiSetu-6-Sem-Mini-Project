const WeatherCard = ({ weatherData }) => {
  if (!weatherData) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-md border flex items-center justify-center h-64">
        <p className="text-gray-400 animate-pulse">Loading weather...</p>
      </div>
    );
  }

  // ── UV level label
  const getUVLevel = (uv) => {
    if (!uv || uv === "--") return { label: "N/A", color: "text-gray-400" };
    if (uv <= 2) return { label: "Low",       color: "text-green-500" };
    if (uv <= 5) return { label: "Moderate",  color: "text-yellow-500" };
    if (uv <= 7) return { label: "High",      color: "text-orange-500" };
    return              { label: "Very High", color: "text-red-500" };
  };

  // ── Unix → readable time
  const formatTime = (unix) => {
    if (!unix) return "--";
    return new Date(unix * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const uvLevel = getUVLevel(weatherData.uv);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border">

      {/* Title */}
      <h3 className="text-xl font-semibold mb-1 text-center text-gray-800">
        Weather Condition
      </h3>

      {/* City */}
      <p className="text-center text-gray-400 mb-2">{weatherData.city}</p>

      {/* Temperature */}
      <p className="text-center text-5xl font-bold text-blue-500 mb-1">
        {weatherData.temp}°C
      </p>

      {/* Condition */}
      <p className="text-center text-lg font-medium text-gray-700">
        {weatherData.condition}
      </p>
      <p className="text-center text-sm text-gray-400 mb-4">
        {weatherData.description}
      </p>

      {/* Row 1 — Humidity + Wind */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-blue-50 rounded-xl p-3 text-center">
          <p className="text-sm text-gray-500 mb-1">Humidity</p>
          <p className="text-xl font-bold text-blue-600">
            💧 {weatherData.humidity}%
          </p>
        </div>
        <div className="bg-green-50 rounded-xl p-3 text-center">
          <p className="text-sm text-gray-500 mb-1">Wind Speed</p>
          <p className="text-xl font-bold text-green-600">
            🌬️ {weatherData.wind} m/s
          </p>
        </div>
      </div>

      {/* Row 2 — Feels Like + UV */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-orange-50 rounded-xl p-3 text-center">
          <p className="text-sm text-gray-500 mb-1">Feels Like</p>
          <p className="text-xl font-bold text-orange-500">
            🌡️ {weatherData.feelsLike ?? "--"}°C
          </p>
        </div>
        <div className="bg-yellow-50 rounded-xl p-3 text-center">
          <p className="text-sm text-gray-500 mb-1">UV Index</p>
          <p className={`text-xl font-bold ${uvLevel.color}`}>
            ☀️ {weatherData.uv ?? "--"}
            <span className="text-xs ml-1 font-normal">{uvLevel.label}</span>
          </p>
        </div>
      </div>

      {/* Row 3 — Sunrise + Sunset */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-amber-50 rounded-xl p-3 text-center">
          <p className="text-sm text-gray-500 mb-1">🌅 Sunrise</p>
          <p className="text-xl font-bold text-amber-500">
            {formatTime(weatherData.sunrise)}
          </p>
        </div>
        <div className="bg-indigo-50 rounded-xl p-3 text-center">
          <p className="text-sm text-gray-500 mb-1">🌇 Sunset</p>
          <p className="text-xl font-bold text-indigo-500">
            {formatTime(weatherData.sunset)}
          </p>
        </div>
      </div>

    </div>
  );
};

export default WeatherCard;