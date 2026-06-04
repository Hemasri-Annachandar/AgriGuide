import React, { useState, useEffect } from 'react';
import { CloudRain, Sun, Droplets, Thermometer, Sprout, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import './Dashboard.css';

const Dashboard = () => {
  const { activeCrops, updateCropStatus } = useFarm();
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [locationName, setLocationName] = useState("Local Farm");
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');

  useEffect(() => {
    const fetchWeather = async (lat, lon) => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code&daily=soil_temperature_18cm_mean&timezone=auto`);
        const data = await res.json();
        setWeather(data);
      } catch (error) {
        console.error("Failed to fetch weather", error);
      } finally {
        setLoadingWeather(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationName("Your Farm (GPS)");
          fetchWeather(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          // Fallback location: Central Valley, California
          setLocationName("Central Valley, CA (Default)");
          fetchWeather(36.7783, -119.4179);
        }
      );
    } else {
      setLocationName("Central Valley, CA (Default)");
      fetchWeather(36.7783, -119.4179);
    }
  }, []);

  // Simple weather code mapping based on WMO Weather interpretation codes
  const getWeatherDescription = (code) => {
    if (code === 0) return { desc: "Clear sky", icon: <Sun size={48} className="text-secondary" /> };
    if (code >= 1 && code <= 3) return { desc: "Partly cloudy", icon: <Sun size={48} className="text-secondary" /> };
    if (code >= 51 && code <= 67) return { desc: "Rain", icon: <CloudRain size={48} className="text-primary" /> };
    return { desc: "Variable", icon: <Sun size={48} className="text-secondary" /> };
  };

  const weatherInfo = weather?.current?.weather_code !== undefined ? getWeatherDescription(weather.current.weather_code) : null;

  const handleActionSubmit = (e) => {
    e.preventDefault();
    if (!selectedCrop) return;
    
    if (actionType === 'irrigation') {
      updateCropStatus(parseInt(selectedCrop), 'healthy');
    } else {
      updateCropStatus(parseInt(selectedCrop), 'warning');
    }
    setShowModal(false);
    setSelectedCrop('');
  };

  const getStatusDisplay = (status) => {
    if (status === 'healthy') return <div className="crop-status healthy"><CheckCircle2 size={14}/> Healthy</div>;
    return <div className="crop-status warning"><AlertTriangle size={14}/> Needs Attention</div>;
  };

  return (
    <div className="dashboard-container">
      <div className="glass-panel weather-widget">
        <div className="weather-header">
          <h3>Current Weather</h3>
          <span className="location">{locationName}</span>
        </div>
        
        {loadingWeather ? (
          <div className="flex items-center justify-center gap-2 text-muted mt-4 mb-4">
            <Loader2 className="spinner" size={24} /> Fetching live weather...
          </div>
        ) : weather && weather.current ? (
          <>
            <div className="weather-main">
              {weatherInfo?.icon}
              <div className="temp-display">
                <h2>{Math.round(weather.current.temperature_2m)}°C</h2>
                <p>{weatherInfo?.desc}</p>
              </div>
            </div>
            <div className="weather-details">
              <div className="detail-item">
                <Droplets size={18} />
                <span>Humidity: {weather.current.relative_humidity_2m}%</span>
              </div>
              <div className="detail-item">
                <Thermometer size={18} />
                <span>Soil Temp: {weather.daily?.soil_temperature_18cm_mean ? Math.round(weather.daily.soil_temperature_18cm_mean[0]) : '--'}°C</span>
              </div>
              <div className="detail-item">
                <CloudRain size={18} />
                <span>Precipitation: {weather.current.precipitation}mm</span>
              </div>
            </div>
          </>
        ) : (
          <div className="text-muted">Weather data unavailable.</div>
        )}
      </div>

      <div className="glass-panel active-crops">
        <h3>Active Crops</h3>
        <div className="crop-list">
          {activeCrops.length === 0 ? (
            <p className="text-muted">No crops currently tracked. Add one from the Recommender!</p>
          ) : (
            activeCrops.map(crop => (
              <div key={crop.id} className="crop-card">
                <div className="crop-icon"><Sprout size={24} /></div>
                <div className="crop-info">
                  <h4>{crop.name}</h4>
                  <p>Planted: {new Date(crop.plantedAt).toLocaleDateString()}</p>
                </div>
                {getStatusDisplay(crop.status)}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="glass-panel quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <button className="btn btn-primary w-full" onClick={() => { setActionType('irrigation'); setShowModal(true); }}>Log Irrigation</button>
          <button className="btn btn-secondary w-full" onClick={() => { setActionType('pest'); setShowModal(true); }}>Report Pest</button>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', background: 'var(--color-surface)' }}>
            <h3 style={{ marginBottom: '1rem' }}>{actionType === 'irrigation' ? 'Log Irrigation' : 'Report Pest'}</h3>
            <form onSubmit={handleActionSubmit}>
              <div className="form-group">
                <label className="form-label">Select Crop</label>
                <select className="form-control" value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)} required>
                  <option value="">Select a crop...</option>
                  {activeCrops.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary flex-1">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
