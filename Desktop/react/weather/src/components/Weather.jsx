 import React, { useEffect, useState } from "react";
import axios from "axios";
import bgImg from "../img/bg.jpeg";
import sunVideo from "../img/gif.mp4";
import rainVideo from "../img/raning.mp4";

function Weather() {
  const apiKey = "063ffda9303eb03ee9310b660e12da32";

  const cities = [
    { name: "إدلب", lat: 35.9306, lon: 36.6339 },
    { name: "دمشق", lat: 33.5138, lon: 36.2765 },
    { name: "ريف دمشق", lat: 33.5167, lon: 36.5167 },
    { name: "حلب", lat: 36.2021, lon: 37.1343 },
    { name: "حمص", lat: 34.7324, lon: 36.7137 },
    { name: "حماة", lat: 35.1318, lon: 36.7578 },
    { name: "اللاذقية", lat: 35.5317, lon: 35.7901 },
    { name: "طرطوس", lat: 34.8959, lon: 35.8867 },
    { name: "دير الزور", lat: 35.3359, lon: 40.1408 },
    { name: "الرقة", lat: 35.9594, lon: 39.0079 },
    { name: "الحسكة", lat: 36.5072, lon: 40.7485 },
    { name: "درعا", lat: 32.6252, lon: 36.1061 },
    { name: "السويداء", lat: 32.7123, lon: 36.5665 },
    { name: "القنيطرة", lat: 33.1259, lon: 35.8246 },
  ];

  // يبدأ التطبيق بمدينة إدلب تلقائياً
  const [selectedCity, setSelectedCity] = useState(cities[0]);
  // حفظ آخر استعلام (إحداثيات أو اسم مدينة) لتحديث الحرارة عند تغيير الوحدة
  const [lastParams, setLastParams] = useState({
    lat: cities[0].lat,
    lon: cities[0].lon,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [unit, setUnit] = useState("metric"); // metric = °C, imperial = °F
  const [error, setError] = useState("");
  const [forecast, setForecast] = useState([]);

  const [weather, setWeather] = useState({
    temp: 0,
    feels_like: 0,
    name: "",
    description: "",
    icon: "01d",
    mainCondition: "Clear",
    temp_max: 0,
    temp_min: 0,
    humidity: 0,
    windSpeed: 0,
  });

  // جلب بيانات الطقس الحالي + توقعات 5 أيام
  const fetchWeatherData = async (params) => {
    try {
      setError("");
      // 1. الطقس الحالي
      const currentRes = await axios.get(
        "https://api.openweathermap.org/data/2.5/weather",
        {
          params: {
            ...params,
            appid: apiKey,
            units: unit,
            lang: "ar",
          },
        }
      );

      const data = currentRes.data;
      setWeather({
        temp: Math.round(data.main.temp),
        feels_like: Math.round(data.main.feels_like),
        temp_max: Math.round(data.main.temp_max),
        temp_min: Math.round(data.main.temp_min),
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        mainCondition: data.weather[0].main,
        name: data.name,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // تحويل إلى كم/ساعة
      });

      // 2. توقعات 5 أيام (نأخذ قراءة واحدة لكل يوم الساعة 12 ظهراً)
      const forecastRes = await axios.get(
        "https://api.openweathermap.org/data/2.5/forecast",
        {
          params: {
            ...params,
            appid: apiKey,
            units: unit,
            lang: "ar",
          },
        }
      );
      const dailyData = forecastRes.data.list.filter((reading) =>
        reading.dt_txt.includes("12:00:00")
      );
      setForecast(dailyData.slice(0, 5));
    } catch (err) {
      setError("لم يتم العثور على المدينة، تأكدي من الاسم.");
    }
  };

  // التحديث عند تغيير المدينة أو تغيير وحدة الحرارة (°C / °F)
  useEffect(() => {
    if (lastParams) {
      fetchWeatherData(lastParams);
    }
  }, [lastParams, unit]);

  // البحث بالكتابة وربطه مع القائمة المنسدلة
  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    // إذا كانت المدينة المكتوبة موجودة في القائمة، نحددها في القائمة تلقائياً
    const matchedCity = cities.find((c) => c.name === trimmed);
    if (matchedCity) {
      setSelectedCity(matchedCity);
      setLastParams({ lat: matchedCity.lat, lon: matchedCity.lon });
    } else {
      // إذا كانت مدينة عالمية أخرى، نُفرغ القائمة المنسدلة لتعرض "اختر مدينة..."
      setSelectedCity(null);
      setLastParams({ q: trimmed });
    }

    setSearchQuery("");
  };
 // تحديد الفيديو حسب حالة الطقس
  const isRainy = ["Rain", "Drizzle", "Thunderstorm"].includes(
    weather.mainCondition
  );

  // تنسيق اسم اليوم بالعربية
  const getDayName = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ar-EG", { weekday: "short" });
  };

  return (
    <div className="weather-container">
      <div className="pro-card">
        {/* الشريط العلوي: قائمة المدن + زر تغيير الوحدة */}
        <div className="top-bar">
          <select
            className="city-select"
            value={selectedCity ? selectedCity.name : ""}
            onChange={(e) => {
              const found = cities.find((c) => c.name === e.target.value);
              if (found) {
                setSelectedCity(found);
                setLastParams({ lat: found.lat, lon: found.lon });
              }
            }}
          >
            <option value="" disabled>
              اختر مدينة...
            </option>
            {cities.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}
              </option>
            ))}
          </select>

          <button
            className="unit-btn"
            onClick={() => setUnit(unit === "metric" ? "imperial" : "metric")}
          >
            {unit === "metric" ? "°C" : "°F"}
          </button>
        </div>

        {/* شريط البحث عن أي مدينة */}
        <form onSubmit={handleSearch} className="search-box">
          <input
            type="text"
            placeholder="ابحثي عن أي مدينة في العالم..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit">🔍</button>
        </form>

        {error && <p className="error-msg">{error}</p>}

        {/* العرض الرئيسي: الفيديو + درجة الحرارة المركزية */}
        <div className="main-weather">
          <div className="video-wrapper">
            <video
              key={isRainy ? "rain" : "sun"}
              src={isRainy ? rainVideo : sunVideo}
              autoPlay
              loop
              muted
              playsInline
              className="w-video"
            />
          </div>

          <h2 className="city-title">{weather.name}</h2>

          <div className="temp-display">
            <span className="big-temp">{weather.temp}°</span>
            <img
              src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
              alt={weather.description}
              className="weather-icon"
            />
          </div>

          <p className="weather-desc">{weather.description}</p>
          <p className="high-low">
            العظمى: {weather.temp_max}° &nbsp;|&nbsp; الصغرى: {weather.temp_min}°
          </p>
        </div>

        {/* تفاصيل إضافية: الرطوبة، الرياح، الحرارة المحسوسة */}
        <div className="details-grid">
          <div className="detail-item">
            <span className="detail-label">💧 الرطوبة</span>
            <span className="detail-value">{weather.humidity}%</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">💨 الرياح</span>
            <span className="detail-value">{weather.windSpeed} كم/س</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">🌡 المحسوسة</span>
            <span className="detail-value">{weather.feels_like}°</span>
          </div>
        </div>

        {/* توقعات الـ 5 أيام القادمة */}
        {forecast.length > 0 && (
          <div className="forecast-section">
            <p className="forecast-title">توقعات الأيام القادمة</p>
            <div className="forecast-list">
              {forecast.map((item) => (
                <div key={item.dt} className="forecast-item">
<span className="f-day">{getDayName(item.dt_txt)}</span>
                  <img
                    src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                    alt=""
                    width={40}
                  />
                  <span className="f-temp">{Math.round(item.main.temp)}°</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Weather;