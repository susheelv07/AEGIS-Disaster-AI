import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import io from 'socket.io-client';
import { Activity, ShieldAlert, Map as MapIcon, Bell, Wind, Flame, Droplets, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const socket = io('http://localhost:5000');

function App() {
  const [alerts, setAlerts] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [view, setView] = useState('map');
  const [userPos, setUserPos] = useState([37.7749, -122.4194]);
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
      });
    }

    socket.on('emergency_alert', (newAlert) => {
      setAlerts((prev) => [newAlert, ...prev]);
    });

    return () => socket.off('emergency_alert');
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (search.length > 2) {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${search}&limit=5`);
        const data = await res.json();
        setSuggestions(data);
      } else {
        setSuggestions([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const handleSelect = (item) => {
    const { lat, lon, display_name } = item;
    setUserPos([parseFloat(lat), parseFloat(lon)]);
    setSearch(display_name);
    setSuggestions([]);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelect(suggestions[0]);
    }
  };

  const handlePredict = async (type) => {
    const res = await fetch('http://localhost:5000/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        location: `Location (${userPos[0].toFixed(2)}, ${userPos[1].toFixed(2)})`, 
        type 
      })
    });
    const data = await res.json();
    setPrediction(data);
  };

  return (
    <div className="dashboard-container">
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert size={32} color="var(--accent-blue)" />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>AEGIS <span style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>DISASTER AI</span></h1>
        </div>

        <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '400px', margin: '0 2rem', position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              placeholder="Search global coordinates or city..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <MapIcon size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          </div>
          {suggestions.length > 0 && (
            <div className="suggestions-dropdown">
              {suggestions.map((item, idx) => (
                <div 
                  key={idx} 
                  className="suggestion-item"
                  onClick={() => handleSelect(item)}
                >
                  {item.display_name}
                </div>
              ))}
            </div>
          )}
        </form>

        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', background: 'var(--bg-primary)', padding: '0.25rem', borderRadius: '8px' }}>
            <button 
              onClick={() => setView('map')}
              className={`nav-btn ${view === 'map' ? 'active' : ''}`}
            >
              <MapIcon size={18} /> Map View
            </button>
            <button 
              onClick={() => setView('analytics')}
              className={`nav-btn ${view === 'analytics' ? 'active' : ''}`}
            >
              <Activity size={18} /> Analytics
            </button>
          </div>
          <div className="alert-bell">
            <Bell size={20} />
            {alerts.length > 0 && <span className="notification-dot">{alerts.length}</span>}
          </div>
        </div>
      </header>

      <aside className="side-panel">
        <section className="glass-card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="var(--accent-blue)" /> AI Prediction Engine
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Deploy CNN (Convolutional Neural Networks) for imagery analysis and ANN (Artificial Neural Networks) for trend forecasting.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button className="action-btn" onClick={() => handlePredict('Flood')}>
              <Droplets size={20} /> Flood Analysis
            </button>
            <button className="action-btn" onClick={() => handlePredict('Fire')}>
              <Flame size={20} /> Fire Risk
            </button>
          </div>
        </section>

        <section className="glass-card" style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Active Risk Assessment</h2>
          {prediction ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="prediction-result"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontWeight: 600 }}>{prediction.type} Risk</span>
                <span className={`status-badge status-${prediction.status.toLowerCase()}`}>
                  {prediction.status}
                </span>
              </div>
              <div className="risk-meter">
                <div className="risk-fill" style={{ width: `${prediction.riskScore}%`, background: prediction.riskScore > 70 ? 'var(--accent-red)' : 'var(--accent-orange)' }}></div>
              </div>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.5rem 0' }}>{prediction.riskScore}% <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-secondary)' }}>Confidence Score</span></p>
              
              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>MODEL INSIGHTS</h4>
                {prediction.factors.map((f, i) => (
                  <div key={i} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <Info size={12} color="var(--accent-blue)" /> {f}
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', textAlign: 'center' }}>
              <Wind size={40} style={{ opacity: 0.2, marginBottom: '1rem' }} />
              <p style={{ fontSize: '0.85rem' }}>Select a disaster type to initialize AI analysis</p>
            </div>
          )}
        </section>
      </aside>

      <main className="map-container">
        {view === 'map' ? (
          <MapContainer center={userPos} zoom={10} scrollWheelZoom={true} key={userPos.join(',')}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            <Marker position={userPos}>
              <Popup>Your Current Location</Popup>
            </Marker>
            {alerts.map((alert, idx) => (
              <Circle 
                key={idx}
                center={[alert.lat || userPos[0] + (Math.random() - 0.5) * 0.1, alert.lng || userPos[1] + (Math.random() - 0.5) * 0.1]} 
                radius={20000}
                pathOptions={{ color: 'var(--accent-red)', fillColor: 'var(--accent-red)', fillOpacity: 0.2 }}
              >
                <Popup>
                  <div style={{ color: '#000' }}>
                    <strong>{alert.type} Alert</strong><br />
                    Risk Score: {alert.riskScore}%<br />
                    Status: Emergency
                  </div>
                </Popup>
              </Circle>
            ))}
          </MapContainer>
        ) : (
          <div className="analytics-view" style={{ padding: '2rem', height: '100%', overflowY: 'auto', background: 'var(--bg-primary)' }}>
            <h2 style={{ marginBottom: '2rem', color: '#fff' }}>AI Model Performance & Historical Trends</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div className="glass-card">
                <h3 style={{ color: 'var(--text-secondary)' }}>Prediction Accuracy (Last 30 Days)</h3>
                <div style={{ height: '300px', marginTop: '1rem' }}>
                  <Bar 
                    data={{
                      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                      datasets: [{
                        label: 'CNN Accuracy (%)',
                        data: [88, 91, 89, 94],
                        backgroundColor: 'rgba(0, 242, 255, 0.6)',
                        borderColor: '#00f2ff',
                        borderWidth: 2
                      }]
                    }}
                    options={{ 
                      maintainAspectRatio: false, 
                      plugins: { legend: { labels: { color: '#fff' } } },
                      scales: { 
                        y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.15)' }, ticks: { color: '#fff' } },
                        x: { ticks: { color: '#fff' } }
                      } 
                    }}
                  />
                </div>
              </div>
              <div className="glass-card">
                <h3 style={{ color: 'var(--text-secondary)' }}>Disaster Frequency by Type</h3>
                <div style={{ height: '300px', marginTop: '1rem' }}>
                  <Line 
                    data={{
                      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
                      datasets: [
                        { label: 'Flood', data: [12, 19, 3, 5, 2], borderColor: '#58a6ff', backgroundColor: '#58a6ff', tension: 0.4, borderWidth: 3 },
                        { label: 'Fire', data: [2, 3, 20, 5, 1], borderColor: '#ff7b72', backgroundColor: '#ff7b72', tension: 0.4, borderWidth: 3 }
                      ]
                    }}
                    options={{ 
                      maintainAspectRatio: false,
                      plugins: { legend: { labels: { color: '#fff' } } },
                      scales: { 
                        y: { grid: { color: 'rgba(255,255,255,0.15)' }, ticks: { color: '#fff' } },
                        x: { ticks: { color: '#fff' } }
                      }
                    }}
                  />
                </div>
              </div>
              <div className="glass-card" style={{ gridColumn: 'span 2' }}>
                <h3>AI Confidence Matrix</h3>
                <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '1rem' }}>Model</th>
                      <th style={{ padding: '1rem' }}>Precision</th>
                      <th style={{ padding: '1rem' }}>Recall</th>
                      <th style={{ padding: '1rem' }}>F1 Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: '1rem' }}>CNN (Imagery)</td>
                      <td style={{ padding: '1rem' }}>0.94</td>
                      <td style={{ padding: '1rem' }}>0.91</td>
                      <td style={{ padding: '1rem' }}>0.92</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '1rem' }}>ANN (Forecasting)</td>
                      <td style={{ padding: '1rem' }}>0.89</td>
                      <td style={{ padding: '1rem' }}>0.87</td>
                      <td style={{ padding: '1rem' }}>0.88</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <aside className="side-panel">
        <section className="glass-card" style={{ height: '100%' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={18} color="var(--accent-red)" /> Live Emergency Feed
          </h2>
          <div className="alert-list">
            <AnimatePresence>
              {alerts.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  No active alerts in current session.
                </div>
              ) : (
                alerts.map((alert, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="alert-item"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--accent-red)' }}>{alert.type} ALERT</span>
                      <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem' }}>High risk detected in {alert.location}. Initiate emergency protocols.</p>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>
      </aside>

    </div>
  );
}

export default App;
