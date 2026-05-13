import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const useReports = () => {
  const [reports, setReports] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [area, setArea] = useState('All');
  const [subArea, setSubArea] = useState('All');

  const fetchData = async () => {
    try {
      console.log('--- DATA FETCH START ---');
      setLoading(true);
      
      const serverHealth = await axios.get(`${API_BASE_URL}/health`).catch(e => e.response);
      console.log('Backend Health Status:', serverHealth?.data || 'Server unreachable');
      
      const [reportsRes, metricsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/reports`),
        axios.get(`${API_BASE_URL}/metrics`)
      ]);
      
      console.log('Reports from API:', reportsRes.data);
      console.log('Metrics from API:', metricsRes.data);
      
      if (Array.isArray(reportsRes.data) && reportsRes.data.length === 0) {
        console.warn('Backend returned 0 reports. Check Supabase table "reports" and RLS policies.');
      }
      
      setReports(reportsRes.data || []);
      setMetrics(metricsRes.data);
      setError(null);
    } catch (err) {
      console.error('CRITICAL FETCH ERROR:', err);
      let msg = 'Error desconocido al cargar datos.';
      
      if (!err.response) {
        msg = 'No se puede conectar con el servidor Flask. Verifica que esté corriendo en el puerto 5000.';
      } else if (err.response.data && err.response.data.error) {
        msg = `Error de Supabase: ${err.response.data.error}`;
      } else {
        msg = `Error del servidor: ${err.response.status} ${err.response.statusText}`;
      }
      
      setError(msg);
    } finally {
      setLoading(false);
      console.log('--- DATA FETCH END ---');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchLower = search.toLowerCase();
      const matchSearch = 
        (report.name || '').toLowerCase().includes(searchLower) ||
        (report.owner || '').toLowerCase().includes(searchLower) ||
        (report.area || '').toLowerCase().includes(searchLower) ||
        (report.sub_area || '').toLowerCase().includes(searchLower);
      
      const matchArea = area === 'All' || report.area === area;
      const matchSubArea = subArea === 'All' || report.sub_area === subArea;

      return matchSearch && matchArea && matchSubArea;
    });
  }, [reports, search, area, subArea]);

  const areas = useMemo(() => {
    // Tolerancia a diferentes nombres de propiedades (area, Area, AREA)
    const rawAreas = reports.map(r => r.area || r.Area || r.AREA).filter(v => v && String(v).trim() !== '' && String(v).toLowerCase() !== 'null');
    const uniqueAreas = [...new Set(rawAreas)].sort();
    return ['All', ...uniqueAreas];
  }, [reports]);

  const subAreas = useMemo(() => {
    const relevantReports = area === 'All' 
      ? reports 
      : reports.filter(r => (r.area || r.Area || r.AREA) === area);
    
    const rawSubAreas = relevantReports.map(r => r.sub_area || r.SubArea || r.SUB_AREA).filter(v => v && String(v).trim() !== '' && String(v).toLowerCase() !== 'null');
    const uniqueSubAreas = [...new Set(rawSubAreas)].sort();
    return ['All', ...uniqueSubAreas];
  }, [reports, area]);

  useEffect(() => {
    setSubArea('All');
  }, [area]);

  return {
    reports: filteredReports,
    allReports: reports,
    metrics,
    loading,
    error,
    search,
    setSearch,
    area,
    setArea,
    subArea,
    setSubArea,
    areas,
    subAreas,
    refresh: fetchData
  };
};
