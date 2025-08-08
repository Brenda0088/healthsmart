import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cloud, Sun, CloudRain, Wind, Thermometer, Eye } from "lucide-react";

export default function HealthWeather() {
  const [weather, setWeather] = useState({
    temperature: 22,
    condition: 'sunny',
    humidity: 65,
    uvIndex: 6,
    airQuality: 'good',
    recommendation: 'Perfect day for outdoor activities! Consider a walk or jog.'
  });

  // Mock weather data (in real app, this would come from a weather API)
  useEffect(() => {
    const mockWeatherData = [
      { temp: 25, condition: 'sunny', humidity: 60, uv: 7, air: 'good', rec: 'Perfect day for outdoor exercise! UV is moderate - apply sunscreen.' },
      { temp: 18, condition: 'cloudy', humidity: 75, uv: 3, air: 'moderate', rec: 'Good day for walking. Air quality is moderate - consider shorter outdoor activities.' },
      { temp: 12, condition: 'rainy', humidity: 85, uv: 2, air: 'good', rec: 'Great day for indoor workouts. Stay hydrated and cozy!' },
      { temp: 28, condition: 'sunny', humidity: 55, uv: 9, air: 'good', rec: 'Very hot day! Exercise early morning or evening. High UV - use sunscreen.' },
    ];
    
    const randomWeather = mockWeatherData[Math.floor(Math.random() * mockWeatherData.length)];
    setWeather({
      temperature: randomWeather.temp,
      condition: randomWeather.condition,
      humidity: randomWeather.humidity,
      uvIndex: randomWeather.uv,
      airQuality: randomWeather.air,
      recommendation: randomWeather.rec
    });
  }, []);

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny': return <Sun className="h-8 w-8 text-yellow-500" />;
      case 'cloudy': return <Cloud className="h-8 w-8 text-gray-500" />;
      case 'rainy': return <CloudRain className="h-8 w-8 text-blue-500" />;
      default: return <Sun className="h-8 w-8 text-yellow-500" />;
    }
  };

  const getAirQualityColor = (quality: string) => {
    switch (quality) {
      case 'good': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUVColor = (index: number) => {
    if (index <= 2) return 'text-green-600';
    if (index <= 5) return 'text-yellow-600';
    if (index <= 7) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <Card className="bg-gradient-to-br from-sky-50 to-blue-100 border-sky-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          {getWeatherIcon(weather.condition)}
          <span>Health & Weather</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="text-center">
            <Thermometer className="h-5 w-5 text-orange-500 mx-auto mb-1" />
            <div className="text-2xl font-bold text-gray-900">{weather.temperature}°</div>
            <div className="text-sm text-gray-600">Temperature</div>
          </div>
          
          <div className="text-center">
            <Wind className="h-5 w-5 text-blue-500 mx-auto mb-1" />
            <div className="text-2xl font-bold text-gray-900">{weather.humidity}%</div>
            <div className="text-sm text-gray-600">Humidity</div>
          </div>
          
          <div className="text-center">
            <Sun className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
            <div className={`text-2xl font-bold ${getUVColor(weather.uvIndex)}`}>{weather.uvIndex}</div>
            <div className="text-sm text-gray-600">UV Index</div>
          </div>
          
          <div className="text-center">
            <Eye className="h-5 w-5 text-green-500 mx-auto mb-1" />
            <Badge className={getAirQualityColor(weather.airQuality)}>
              {weather.airQuality.charAt(0).toUpperCase() + weather.airQuality.slice(1)}
            </Badge>
            <div className="text-sm text-gray-600">Air Quality</div>
          </div>
        </div>

        <div className="bg-white/70 rounded-lg p-4 border border-sky-200">
          <h4 className="font-medium text-sky-800 mb-2">🌟 Today's Health Tip</h4>
          <p className="text-sky-700 text-sm">{weather.recommendation}</p>
        </div>
      </CardContent>
    </Card>
  );
}