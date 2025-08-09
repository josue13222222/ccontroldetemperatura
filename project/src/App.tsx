import React, { useState, useEffect } from 'react';
import {
  Thermometer,
  Droplets,
  Sun,
  Fan,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Activity,
  Settings,
  Calendar,
  TrendingUp,
  Shield,
  Zap,
  Wifi,
  Database,
  Clock,
  BarChart3,
  Eye,
  Power
} from 'lucide-react';

interface SensorData {
  timestamp: string;
  temperature: number;
  humidity: number;
  lightLevel: number;
}

interface Alert {
  id: string;
  type: 'warning' | 'error' | 'success';
  message: string;
  timestamp: string;
}

interface DeviceStatus {
  fan: boolean;
  dehumidifier: boolean;
  lights: boolean;
}

function App() {
  const [currentData, setCurrentData] = useState<SensorData>({
    timestamp: new Date().toISOString(),
    temperature: 24.5,
    humidity: 58.2,
    lightLevel: 75.3
  });

  const [historicalData, setHistoricalData] = useState<SensorData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [devices, setDevices] = useState<DeviceStatus>({
    fan: false,
    dehumidifier: false,
    lights: true
  });
  
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('day');

  // Simular datos históricos
  useEffect(() => {
    const generateHistoricalData = () => {
      const data: SensorData[] = [];
      const now = new Date();
      
      for (let i = 23; i >= 0; i--) {
        const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
        data.push({
          timestamp: timestamp.toISOString(),
          temperature: 20 + Math.random() * 15 + Math.sin(i * 0.5) * 3,
          humidity: 45 + Math.random() * 25 + Math.cos(i * 0.3) * 10,
          lightLevel: 60 + Math.random() * 40
        });
      }
      return data;
    };

    setHistoricalData(generateHistoricalData());
  }, [timeRange]);

  // Simular datos en tiempo real
  useEffect(() => {
    const interval = setInterval(() => {
      const newData: SensorData = {
        timestamp: new Date().toISOString(),
        temperature: 20 + Math.random() * 15,
        humidity: 45 + Math.random() * 25,
        lightLevel: 60 + Math.random() * 40
      };
      
      setCurrentData(newData);
      
      // Generar alertas basadas en los valores
      const newAlerts: Alert[] = [];
      
      if (newData.humidity > 65) {
        newAlerts.push({
          id: Date.now().toString(),
          type: 'error',
          message: 'Humedad crítica: Riesgo de condensación en circuitos',
          timestamp: new Date().toISOString()
        });
      }
      
      if (newData.temperature > 30) {
        newAlerts.push({
          id: (Date.now() + 1).toString(),
          type: 'warning',
          message: 'Temperatura elevada: Ventilación automática activada',
          timestamp: new Date().toISOString()
        });
      }

      if (newData.lightLevel < 40) {
        newAlerts.push({
          id: (Date.now() + 2).toString(),
          type: 'warning',
          message: 'Iluminación insuficiente detectada',
          timestamp: new Date().toISOString()
        });
      }
      
      if (newAlerts.length > 0) {
        setAlerts(prev => [...newAlerts, ...prev].slice(0, 10));
      }

      // Control automático de dispositivos
      setDevices(prev => ({
        fan: newData.temperature > 28,
        dehumidifier: newData.humidity > 65,
        lights: newData.lightLevel < 50
      }));
      
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (value: number, type: 'temp' | 'humidity' | 'light') => {
    if (type === 'temp') {
      if (value > 30) return 'text-red-500';
      if (value < 15) return 'text-blue-500';
      return 'text-emerald-500';
    }
    if (type === 'humidity') {
      if (value > 65) return 'text-red-500';
      if (value < 30) return 'text-amber-500';
      return 'text-emerald-500';
    }
    if (type === 'light') {
      if (value < 40) return 'text-amber-500';
      return 'text-emerald-500';
    }
    return 'text-slate-600';
  };

  const getStatusBg = (value: number, type: 'temp' | 'humidity' | 'light') => {
    if (type === 'temp') {
      if (value > 30) return 'from-red-500/20 to-red-600/20 border-red-200';
      if (value < 15) return 'from-blue-500/20 to-blue-600/20 border-blue-200';
      return 'from-emerald-500/20 to-emerald-600/20 border-emerald-200';
    }
    if (type === 'humidity') {
      if (value > 65) return 'from-red-500/20 to-red-600/20 border-red-200';
      if (value < 30) return 'from-amber-500/20 to-amber-600/20 border-amber-200';
      return 'from-emerald-500/20 to-emerald-600/20 border-emerald-200';
    }
    if (type === 'light') {
      if (value < 40) return 'from-amber-500/20 to-amber-600/20 border-amber-200';
      return 'from-emerald-500/20 to-emerald-600/20 border-emerald-200';
    }
    return 'from-slate-500/20 to-slate-600/20 border-slate-200';
  };

  const LineChart = ({ data, dataKey, color, unit }: { 
    data: SensorData[], 
    dataKey: keyof SensorData, 
    color: string, 
    unit: string 
  }) => {
    // Handle empty data array
    if (!data || data.length === 0) {
      return (
        <div className="h-64 w-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
          <div className="text-center">
            <Database className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Cargando datos históricos...</p>
            <p className="text-slate-400 text-sm">Conectando con sensores</p>
          </div>
        </div>
      );
    }

    const maxValue = Math.max(...data.map(d => d[dataKey] as number));
    const minValue = Math.min(...data.map(d => d[dataKey] as number));
    const range = maxValue - minValue || 1;

    return (
      <div className="h-64 w-full relative">
        <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 rounded-xl"></div>
        <svg width="100%" height="100%" viewBox="0 0 400 256" className="relative z-10 overflow-visible">
          <defs>
            <linearGradient id={`gradient-${dataKey}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{stopColor: color, stopOpacity: 0.4}} />
              <stop offset="50%" style={{stopColor: color, stopOpacity: 0.2}} />
              <stop offset="100%" style={{stopColor: color, stopOpacity: 0.05}} />
            </linearGradient>
            <filter id={`glow-${dataKey}`}>
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Líneas de cuadrícula */}
          {[0, 25, 50, 75, 100].map((y) => (
            <line
              key={y}
              x1="20"
              y1={(y * 216) / 100 + 20}
              x2="380"
              y2={(y * 216) / 100 + 20}
              stroke="#e2e8f0"
              strokeWidth="1"
              strokeDasharray="4,4"
              opacity="0.6"
            />
          ))}

          {/* Área bajo la curva */}
          <path
            d={`M 20 ${236 - ((data[0][dataKey] as number - minValue) / range) * 216} 
                ${data.map((d, i) => 
                  `L ${20 + (i * 360) / (data.length - 1)} ${236 - ((d[dataKey] as number - minValue) / range) * 216}`
                ).join(' ')} 
                L 380 236 L 20 236 Z`}
            fill={`url(#gradient-${dataKey})`}
          />

          {/* Línea principal */}
          <path
            d={`M ${data.map((d, i) => 
              `${i === 0 ? 'M' : 'L'} ${20 + (i * 360) / (data.length - 1)} ${236 - ((d[dataKey] as number - minValue) / range) * 216}`
            ).join(' ')}`}
            stroke={color}
            strokeWidth="3"
            fill="none"
            filter={`url(#glow-${dataKey})`}
            className="drop-shadow-sm"
          />

          {/* Puntos de datos */}
          {data.map((d, i) => (
            <g key={i}>
              <circle
                cx={20 + (i * 360) / (data.length - 1)}
                cy={236 - ((d[dataKey] as number - minValue) / range) * 216}
                r="6"
                fill="white"
                stroke={color}
                strokeWidth="3"
                className="hover:r-8 transition-all cursor-pointer drop-shadow-md"
              />
              <circle
                cx={20 + (i * 360) / (data.length - 1)}
                cy={236 - ((d[dataKey] as number - minValue) / range) * 216}
                r="3"
                fill={color}
                className="pointer-events-none"
              />
              <title>{`${(d[dataKey] as number).toFixed(1)}${unit} - ${new Date(d.timestamp).toLocaleTimeString()}`}</title>
            </g>
          ))}
        </svg>
        
        {/* Etiquetas de valores */}
        <div className="flex justify-between text-xs text-slate-500 mt-3 px-5">
          <span className="font-medium">{minValue.toFixed(1)}{unit}</span>
          <span className="font-medium">{((maxValue + minValue) / 2).toFixed(1)}{unit}</span>
          <span className="font-medium">{maxValue.toFixed(1)}{unit}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-2xl shadow-2xl">
                  <Shield className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Monitoreo Ambiental
                </h1>
                <p className="text-slate-400 text-lg font-medium">Sala Técnica - Control de Almacenamiento</p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Wifi className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400 text-sm font-medium">Conectado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span className="text-blue-400 text-sm font-medium">Tiempo real</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex bg-slate-800/50 backdrop-blur-sm rounded-xl p-1 shadow-lg border border-slate-700">
                {(['day', 'week', 'month'] as const).map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
                      timeRange === range
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                  >
                    {range === 'day' ? 'Día' : range === 'week' ? 'Semana' : 'Mes'}
                  </button>
                ))}
              </div>
              
              <div className="flex items-center space-x-3 bg-slate-800/50 backdrop-blur-sm px-4 py-3 rounded-xl border border-slate-700">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50"></div>
                <span className="text-slate-300 font-semibold">Sistema Activo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cards de valores actuales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className={`bg-gradient-to-br ${getStatusBg(currentData.temperature, 'temp')} backdrop-blur-sm rounded-2xl p-6 shadow-2xl border transform hover:scale-105 transition-all duration-300`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="bg-red-500/20 p-2 rounded-xl">
                    <Thermometer className="w-6 h-6 text-red-400" />
                  </div>
                  <p className="text-slate-700 font-semibold">Temperatura</p>
                </div>
                <p className={`text-4xl font-bold ${getStatusColor(currentData.temperature, 'temp')} mb-2`}>
                  {currentData.temperature.toFixed(1)}°C
                </p>
                <p className="text-slate-600 text-sm font-medium">Rango óptimo: 18-28°C</p>
              </div>
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-red-400/20 to-red-500/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <TrendingUp className="w-10 h-10 text-red-400" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-400 rounded-full flex items-center justify-center">
                  <Eye className="w-3 h-3 text-white" />
                </div>
              </div>
            </div>
          </div>

          <div className={`bg-gradient-to-br ${getStatusBg(currentData.humidity, 'humidity')} backdrop-blur-sm rounded-2xl p-6 shadow-2xl border transform hover:scale-105 transition-all duration-300`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="bg-blue-500/20 p-2 rounded-xl">
                    <Droplets className="w-6 h-6 text-blue-400" />
                  </div>
                  <p className="text-slate-700 font-semibold">Humedad</p>
                </div>
                <p className={`text-4xl font-bold ${getStatusColor(currentData.humidity, 'humidity')} mb-2`}>
                  {currentData.humidity.toFixed(1)}%
                </p>
                <p className="text-slate-600 text-sm font-medium">Rango óptimo: 30-65%</p>
              </div>
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-400/20 to-blue-500/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <Activity className="w-10 h-10 text-blue-400" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-400 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-3 h-3 text-white" />
                </div>
              </div>
            </div>
          </div>

          <div className={`bg-gradient-to-br ${getStatusBg(currentData.lightLevel, 'light')} backdrop-blur-sm rounded-2xl p-6 shadow-2xl border transform hover:scale-105 transition-all duration-300`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="bg-yellow-500/20 p-2 rounded-xl">
                    <Sun className="w-6 h-6 text-yellow-400" />
                  </div>
                  <p className="text-slate-700 font-semibold">Nivel de Luz</p>
                </div>
                <p className={`text-4xl font-bold ${getStatusColor(currentData.lightLevel, 'light')} mb-2`}>
                  {currentData.lightLevel.toFixed(1)}%
                </p>
                <p className="text-slate-600 text-sm font-medium">Mínimo recomendado: 50%</p>
              </div>
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400/20 to-yellow-500/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <Sun className="w-10 h-10 text-yellow-400" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Zap className="w-3 h-3 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gráficas y controles */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Gráficas */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <div className="bg-red-500/20 p-2 rounded-xl mr-3">
                  <Thermometer className="w-6 h-6 text-red-400" />
                </div>
                Temperatura - Últimas 24h
                <div className="ml-auto flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                  <span className="text-red-400 text-sm font-medium">Activo</span>
                </div>
              </h3>
              <LineChart 
                data={historicalData} 
                dataKey="temperature" 
                color="#f87171" 
                unit="°C" 
              />
            </div>

            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <div className="bg-blue-500/20 p-2 rounded-xl mr-3">
                  <Droplets className="w-6 h-6 text-blue-400" />
                </div>
                Humedad - Últimas 24h
                <div className="ml-auto flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-blue-400 text-sm font-medium">Activo</span>
                </div>
              </h3>
              <LineChart 
                data={historicalData} 
                dataKey="humidity" 
                color="#60a5fa" 
                unit="%" 
              />
            </div>

            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <div className="bg-yellow-500/20 p-2 rounded-xl mr-3">
                  <Sun className="w-6 h-6 text-yellow-400" />
                </div>
                Nivel de Luz - Últimas 24h
                <div className="ml-auto flex items-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                  <span className="text-yellow-400 text-sm font-medium">Activo</span>
                </div>
              </h3>
              <LineChart 
                data={historicalData} 
                dataKey="lightLevel" 
                color="#fbbf24" 
                unit="%" 
              />
            </div>
          </div>

          {/* Panel de control y alertas */}
          <div className="space-y-6">
            {/* Control automático de dispositivos */}
            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <div className="bg-purple-500/20 p-2 rounded-xl mr-3">
                  <Settings className="w-6 h-6 text-purple-400" />
                </div>
                Control Automático
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl border border-slate-600 hover:bg-slate-700/50 transition-all duration-300">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${devices.fan ? 'bg-blue-500/20' : 'bg-slate-600/20'}`}>
                      <Fan className={`w-6 h-6 ${devices.fan ? 'text-blue-400 animate-spin' : 'text-slate-400'}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">Ventilador</p>
                      <p className="text-slate-400 text-sm">Auto: {'>'} 28°C</p>
                    </div>
                  </div>
                  <div className={`w-14 h-7 rounded-full ${devices.fan ? 'bg-gradient-to-r from-blue-500 to-blue-600' : 'bg-slate-600'} relative transition-all duration-300 shadow-lg`}>
                    <div className={`w-6 h-6 bg-white rounded-full absolute top-0.5 transition-transform duration-300 shadow-md ${devices.fan ? 'translate-x-7' : 'translate-x-0.5'}`}>
                      <Power className={`w-3 h-3 ${devices.fan ? 'text-blue-500' : 'text-slate-400'} absolute top-1.5 left-1.5`} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl border border-slate-600 hover:bg-slate-700/50 transition-all duration-300">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${devices.dehumidifier ? 'bg-blue-500/20' : 'bg-slate-600/20'}`}>
                      <Droplets className={`w-6 h-6 ${devices.dehumidifier ? 'text-blue-400' : 'text-slate-400'}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">Deshumidificador</p>
                      <p className="text-slate-400 text-sm">Auto: {'>'} 65%</p>
                    </div>
                  </div>
                  <div className={`w-14 h-7 rounded-full ${devices.dehumidifier ? 'bg-gradient-to-r from-blue-500 to-blue-600' : 'bg-slate-600'} relative transition-all duration-300 shadow-lg`}>
                    <div className={`w-6 h-6 bg-white rounded-full absolute top-0.5 transition-transform duration-300 shadow-md ${devices.dehumidifier ? 'translate-x-7' : 'translate-x-0.5'}`}>
                      <Power className={`w-3 h-3 ${devices.dehumidifier ? 'text-blue-500' : 'text-slate-400'} absolute top-1.5 left-1.5`} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl border border-slate-600 hover:bg-slate-700/50 transition-all duration-300">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${devices.lights ? 'bg-yellow-500/20' : 'bg-slate-600/20'}`}>
                      <Lightbulb className={`w-6 h-6 ${devices.lights ? 'text-yellow-400' : 'text-slate-400'}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">Iluminación</p>
                      <p className="text-slate-400 text-sm">Auto: {'<'} 50%</p>
                    </div>
                  </div>
                  <div className={`w-14 h-7 rounded-full ${devices.lights ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' : 'bg-slate-600'} relative transition-all duration-300 shadow-lg`}>
                    <div className={`w-6 h-6 bg-white rounded-full absolute top-0.5 transition-transform duration-300 shadow-md ${devices.lights ? 'translate-x-7' : 'translate-x-0.5'}`}>
                      <Power className={`w-3 h-3 ${devices.lights ? 'text-yellow-500' : 'text-slate-400'} absolute top-1.5 left-1.5`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Alertas recientes */}
            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <div className="bg-orange-500/20 p-2 rounded-xl mr-3">
                  <AlertTriangle className="w-6 h-6 text-orange-400" />
                </div>
                Alertas del Sistema
              </h3>
              
              <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
                {alerts.length === 0 ? (
                  <div className="flex items-center space-x-4 p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                    <div className="bg-emerald-500/20 p-2 rounded-xl">
                      <CheckCircle className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-emerald-300">Sistema Operativo</p>
                      <p className="text-emerald-400 text-sm">Todos los parámetros en rango normal</p>
                    </div>
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-xl flex items-start space-x-4 border transition-all duration-300 hover:scale-105 ${
                        alert.type === 'error'
                          ? 'bg-red-500/10 border-red-500/20'
                          : alert.type === 'warning'
                          ? 'bg-orange-500/10 border-orange-500/20'
                          : 'bg-emerald-500/10 border-emerald-500/20'
                      }`}
                    >
                      <div className={`p-2 rounded-xl ${
                        alert.type === 'error'
                          ? 'bg-red-500/20'
                          : alert.type === 'warning'
                          ? 'bg-orange-500/20'
                          : 'bg-emerald-500/20'
                      }`}>
                        <AlertTriangle
                          className={`w-5 h-5 ${
                            alert.type === 'error'
                              ? 'text-red-400'
                              : alert.type === 'warning'
                              ? 'text-orange-400'
                              : 'text-emerald-400'
                          }`}
                        />
                      </div>
                      <div className="flex-1">
                        <p className={`font-semibold ${
                          alert.type === 'error'
                            ? 'text-red-300'
                            : alert.type === 'warning'
                            ? 'text-orange-300'
                            : 'text-emerald-300'
                        }`}>
                          {alert.message}
                        </p>
                        <p className={`text-sm ${
                          alert.type === 'error'
                            ? 'text-red-400'
                            : alert.type === 'warning'
                            ? 'text-orange-400'
                            : 'text-emerald-400'
                        }`}>
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Estadísticas del día */}
            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <div className="bg-indigo-500/20 p-2 rounded-xl mr-3">
                  <Calendar className="w-6 h-6 text-indigo-400" />
                </div>
                Estadísticas Diarias
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-slate-700/30 rounded-xl">
                  <span className="text-slate-300 font-medium">Temp. Promedio</span>
                  <span className="font-bold text-red-400 text-lg">
                    {(historicalData.reduce((acc, d) => acc + d.temperature, 0) / historicalData.length || 0).toFixed(1)}°C
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-700/30 rounded-xl">
                  <span className="text-slate-300 font-medium">Humedad Promedio</span>
                  <span className="font-bold text-blue-400 text-lg">
                    {(historicalData.reduce((acc, d) => acc + d.humidity, 0) / historicalData.length || 0).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-700/30 rounded-xl">
                  <span className="text-slate-300 font-medium">Luz Promedio</span>
                  <span className="font-bold text-yellow-400 text-lg">
                    {(historicalData.reduce((acc, d) => acc + d.lightLevel, 0) / historicalData.length || 0).toFixed(1)}%
                  </span>
                </div>
                
                <div className="pt-4 border-t border-slate-600">
                  <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl">
                    <span className="text-slate-300 font-medium flex items-center">
                      <Zap className="w-5 h-5 mr-2 text-emerald-400" />
                      Tiempo Activo
                    </span>
                    <span className="font-bold text-emerald-400 text-lg">98.5%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer con información adicional */}
        <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-slate-700/30 rounded-xl">
              <div className="bg-emerald-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Database className="w-8 h-8 text-emerald-400" />
              </div>
              <h4 className="font-bold text-white mb-2">Sensores Conectados</h4>
              <p className="text-3xl font-bold text-emerald-400 mb-1">3</p>
              <p className="text-slate-400 text-sm">DHT22, LDR, Relé</p>
            </div>
            <div className="text-center p-4 bg-slate-700/30 rounded-xl">
              <div className="bg-blue-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Clock className="w-8 h-8 text-blue-400" />
              </div>
              <h4 className="font-bold text-white mb-2">Tiempo de Actividad</h4>
              <p className="text-3xl font-bold text-blue-400 mb-1">47d</p>
              <p className="text-slate-400 text-sm">Sin interrupciones</p>
            </div>
            <div className="text-center p-4 bg-slate-700/30 rounded-xl">
              <div className="bg-purple-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Activity className="w-8 h-8 text-purple-400" />
              </div>
              <h4 className="font-bold text-white mb-2">Última Actualización</h4>
              <p className="text-3xl font-bold text-purple-400 mb-1">
                {new Date(currentData.timestamp).toLocaleTimeString()}
              </p>
              <p className="text-slate-400 text-sm">Actualización automática</p>
            </div>
            <div className="text-center p-4 bg-slate-700/30 rounded-xl">
              <div className="bg-orange-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Shield className="w-8 h-8 text-orange-400" />
              </div>
              <h4 className="font-bold text-white mb-2">Estado del Sistema</h4>
              <p className="text-3xl font-bold text-orange-400 mb-1">100%</p>
              <p className="text-slate-400 text-sm">Operativo</p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(51, 65, 85, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.5);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.7);
        }
      `}</style>
    </div>
  );
}

export default App;