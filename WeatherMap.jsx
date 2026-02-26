import { useState, useCallback, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 修复 Leaflet 默认图标问题
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

export default function WeatherMap({ onLocationSelect, selectedLat, selectedLon, hint }) {
  const [inputLat, setInputLat] = useState('');
  const [inputLon, setInputLon] = useState('');
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const onLocationSelectRef = useRef(onLocationSelect);

  // 保持 onLocationSelect 引用最新
  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  // 初始化地图（只执行一次）
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // 创建地图实例，默认显示中国
    const map = L.map(mapRef.current).setView([35.0, 105.0], 4);

    // 添加 OpenStreetMap 图层
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    // 点击地图事件
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      const roundedLat = parseFloat(lat.toFixed(4));
      const roundedLon = parseFloat(lng.toFixed(4));
      
      // 移除旧标记
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
      }
      
      // 添加新标记
      markerRef.current = L.marker([roundedLat, roundedLon]).addTo(map);
      markerRef.current.bindPopup(`📍 位置<br>纬度: ${roundedLat}<br>经度: ${roundedLon}`).openPopup();
      
      // 更新输入框和回调
      setInputLat(roundedLat.toString());
      setInputLon(roundedLon.toString());
      onLocationSelectRef.current?.(roundedLat, roundedLon);
    });

    mapInstanceRef.current = map;

    // 清理函数
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // 空依赖数组，只初始化一次

  // 当选中的坐标改变时，更新地图标记
  useEffect(() => {
    if (!mapInstanceRef.current || selectedLat === null || selectedLon === null) return;

    const map = mapInstanceRef.current;
    
    // 移除旧标记
    if (markerRef.current) {
      map.removeLayer(markerRef.current);
    }
    
    // 添加新标记
    markerRef.current = L.marker([selectedLat, selectedLon]).addTo(map);
    markerRef.current.bindPopup(`📍 位置<br>纬度: ${selectedLat}<br>经度: ${selectedLon}`).openPopup();
    
    // 移动地图视图到标记位置
    map.setView([selectedLat, selectedLon], 10);
    
    // 更新输入框
    setInputLat(selectedLat.toString());
    setInputLon(selectedLon.toString());
  }, [selectedLat, selectedLon]);

  // 处理手动输入坐标
  const handleManualSelect = useCallback(() => {
    const lat = parseFloat(inputLat);
    const lon = parseFloat(inputLon);
    if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      onLocationSelectRef.current?.(lat, lon);
    } else {
      alert('请输入有效的经纬度（纬度: -90~90，经度: -180~180）');
    }
  }, [inputLat, inputLon]);

  // 常用城市快捷选择
  const cities = [
    { name: '北京', lat: 39.9042, lon: 116.4074 },
    { name: '上海', lat: 31.2304, lon: 121.4737 },
    { name: '广州', lat: 23.1291, lon: 113.2644 },
    { name: '深圳', lat: 22.5431, lon: 114.0579 },
    { name: '成都', lat: 30.5728, lon: 104.0668 },
    { name: '杭州', lat: 30.2741, lon: 120.1551 },
    { name: '武汉', lat: 30.5928, lon: 114.3055 },
    { name: '西安', lat: 34.3416, lon: 108.9398 },
    { name: '南京', lat: 32.0603, lon: 118.7969 },
    { name: '重庆', lat: 29.4316, lon: 106.9123 },
  ];

  const handleCitySelect = (city) => {
    onLocationSelectRef.current?.(city.lat, city.lon);
  };

  return (
    <div className="weather-map-container">
      {/* Leaflet 地图容器 */}
      <div 
        ref={mapRef}
        style={{
          height: '400px',
          borderRadius: '8px',
          overflow: 'hidden',
          border: '2px solid #1890ff',
          background: '#f5f5f5',
          zIndex: 1,
        }}
      />


      {/* 手动输入坐标 */}
      <div style={{
        marginTop: '12px',
        padding: '12px',
        background: 'rgba(24, 144, 255, 0.05)',
        borderRadius: '8px',
      }}>
        <p style={{ margin: '0 0 8px', fontSize: '14px', color: '#1890ff', fontWeight: 500 }}>
          📍 输入坐标或选择城市
        </p>
        
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
          <input
            type="number"
            step="0.0001"
            placeholder="纬度 (如: 39.9042)"
            value={inputLat}
            onChange={(e) => setInputLat(e.target.value)}
            style={{
              flex: '1',
              minWidth: '120px',
              padding: '8px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
          <input
            type="number"
            step="0.0001"
            placeholder="经度 (如: 116.4074)"
            value={inputLon}
            onChange={(e) => setInputLon(e.target.value)}
            style={{
              flex: '1',
              minWidth: '120px',
              padding: '8px 12px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
          <button
            onClick={handleManualSelect}
            style={{
              padding: '8px 16px',
              background: '#1890ff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              whiteSpace: 'nowrap',
            }}
          >
            确认位置
          </button>
        </div>

        {/* 快速选择城市 */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {cities.map((city) => (
            <button
              key={city.name}
              onClick={() => handleCitySelect(city)}
              style={{
                padding: '4px 10px',
                background: selectedLat === city.lat && selectedLon === city.lon ? '#1890ff' : 'white',
                color: selectedLat === city.lat && selectedLon === city.lon ? 'white' : '#595959',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                transition: 'all 0.2s',
              }}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {/* 当前选择的位置 */}
      {selectedLat !== null && selectedLon !== null && (
        <div style={{
          marginTop: '8px',
          padding: '8px 12px',
          background: '#e6f7ff',
          borderRadius: '4px',
          fontSize: '14px',
          color: '#1890ff',
        }}>
          ✅ 已选择位置: 纬度 {selectedLat.toFixed(4)}, 经度 {selectedLon.toFixed(4)}
        </div>
      )}

      <p style={{ 
        textAlign: 'center', 
        color: '#8c8c8c', 
        fontSize: '13px',
        marginTop: '8px',
        marginBottom: 0,
      }}>
        {hint || '🗺️ 可缩放、拖动地图，点击选择位置'}
      </p>
    </div>
  );
}
