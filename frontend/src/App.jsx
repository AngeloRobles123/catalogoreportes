import React from 'react';
import ReactDOM from 'react-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import {
  Search, ExternalLink,
  Database, Layout,
  Compass, RefreshCcw, AlertTriangle,
  FolderOpen, ChevronDown, BarChart2, TrendingUp, X
} from 'lucide-react';
import { useReports } from './hooks/useReports';

// ── Estilo compartido del tooltip de Recharts ────────────────────────────
const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #D9CDBF',
  borderRadius: '8px',
  color: '#3D2B1F',
  fontSize: '12px',
  boxShadow: '0 8px 32px rgba(61,43,31,0.12)',
};

// ── Sub-componentes ───────────────────────────────────────────────────────

const AuroraBackground = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" style={{ backgroundColor: '#E8DDD0' }}>
    <div className="aurora-blob -top-20 -left-20" />
    <div className="aurora-blob aurora-blob-blue bottom-0 right-0" />
  </div>
);

const Header = () => (
  <header className="sticky top-0 z-50 w-full backdrop-blur-xl border-b" style={{ backgroundColor: 'rgba(61,43,31,0.95)', borderColor: 'rgba(61,43,31,0.2)' }}>
    <div className="container-center h-16 flex items-center justify-between">
      <div className="flex flex-col">
        <h1 className="text-xl font-bold leading-none tracking-tight" style={{ color: '#F2EAE0' }}>Explorandes</h1>
        <p className="text-xs uppercase tracking-widest mt-1" style={{ color: 'rgba(242,234,224,0.7)' }}>Catálogo de Reportes</p>
      </div>
      <div className="flex items-center">
        <img src="/logo.png" alt="Explorandes Logo" className="h-10 w-auto rounded-md shadow-sm" />
      </div>
    </div>
  </header>
);

const MetricCard = ({ title, value, icon: Icon, accentClass, iconColorClass, bgAccentClass, delay }) => (
  <div className="glass-card p-8 v-fade-in" style={{ animationDelay: `${delay}ms`, background: '#F5EFE6', borderLeft: '3px solid #C25B35' }}>
    <div className="flex items-start justify-between card-title-row">
      <p className="text-base font-semibold uppercase tracking-wide" style={{ color: '#8A7060' }}>{title}</p>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${bgAccentClass}`}>
        <Icon size={15} className={iconColorClass} strokeWidth={2} />
      </div>
    </div>
    <h3 className="text-5xl font-bold tracking-tight leading-none mt-2" style={{ color: '#3D2B1F' }}>{value}</h3>
  </div>
);

const TableBadge = ({ area }) => {
  const configs = {
    'Operaciones':               'bg-[#4A5240] text-[#F2EAE0] border-[#4A5240]',
    'Administración y Finanzas': 'bg-[#4A5240] text-[#F2EAE0] border-[#4A5240]',
    'Comercial':                 'bg-[#4A5240] text-[#F2EAE0] border-[#4A5240]',
    'A/B':                       'bg-[#4A5240] text-[#F2EAE0] border-[#4A5240]',
  };
  const classes = configs[area] || 'bg-[#4A5240] text-[#F2EAE0] border-[#4A5240]';
  return (
    <span 
      className={`px-[14px] py-[6px] rounded-md font-semibold whitespace-nowrap border ${classes}`}
      style={{ fontSize: '13px' }}
    >
      {area}
    </span>
  );
};

const FilterSelect = ({ label, value, onSelect, options, disabled }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [rect, setRect] = React.useState(null);
  const buttonRef = React.useRef(null);
  const panelRef = React.useRef(null);

  // Normalizar opciones a objetos { value, label }
  const normalizedOptions = (options || []).map(opt => {
    if (typeof opt === 'string') return { value: opt, label: opt };
    if (opt && typeof opt === 'object' && opt.value !== undefined) return opt;
    return { value: String(opt), label: String(opt) };
  });

  const selectedOption = normalizedOptions.find(o => o.value === value);
  const displayLabel = selectedOption ? selectedOption.label : (value === 'All' ? 'Todas' : value);

  // Recalcular posición del botón en cada apertura y en scroll/resize
  const recalc = React.useCallback(() => {
    if (buttonRef.current) setRect(buttonRef.current.getBoundingClientRect());
  }, []);

  const open = () => {
    recalc();
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);
  const toggle = () => (isOpen ? close() : open());

  React.useEffect(() => {
    if (!isOpen) return;
    const handleScroll = () => recalc();
    const handleResize = () => recalc();
    // Cerrar al hacer click fuera
    const handleClickOutside = (e) => {
      if (
        buttonRef.current && !buttonRef.current.contains(e.target) &&
        panelRef.current  && !panelRef.current.contains(e.target)
      ) close();
    };
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, recalc]);

  const handleSelect = (optValue) => {
    onSelect(optValue);
    close();
  };

  // Portal: renderizar el panel DIRECTAMENTE en <body> para escapar
  // de cualquier stacking context creado por backdrop-filter, transform, etc.
  const dropdownPortal = isOpen && !disabled && rect
    ? ReactDOM.createPortal(
        <div
          ref={panelRef}
          style={{
            position: 'fixed',
            top: rect.bottom + 6,
            left: rect.left,
            width: rect.width,
            zIndex: 9999,
          }}
        >
          <div
            style={{
              background: '#F5EFE6',
              border: '1px solid #D9CDBF',
              borderRadius: '12px',
              boxShadow: '0 16px 48px rgba(61,43,31,0.15)',
              padding: '6px',
            }}
          >
            <div style={{ maxHeight: '240px', overflowY: 'auto' }} className="custom-scrollbar">
              {normalizedOptions.map((opt) => (
                <div
                  key={opt.value}
                  onMouseDown={(e) => {
                    // Prevenir que el blur del botón cierre el panel antes del click
                    e.preventDefault();
                    handleSelect(opt.value);
                  }}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: value === opt.value ? '#C25B35' : '#3D2B1F',
                    background: value === opt.value ? 'rgba(194,91,53,0.10)' : 'transparent',
                    fontWeight: value === opt.value ? 600 : 400,
                    transition: 'background 0.15s, color 0.15s',
                  }}
                  onMouseEnter={e => {
                    if (value !== opt.value) {
                      e.currentTarget.style.background = '#EDE4D8';
                      e.currentTarget.style.color = '#3D2B1F';
                    }
                  }}
                  onMouseLeave={e => {
                    if (value !== opt.value) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#3D2B1F';
                    }
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {opt.label}
                  </span>
                  {value === opt.value && (
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#C25B35', flexShrink: 0, marginLeft: '8px' }} />
                  )}
                </div>
              ))}
              {normalizedOptions.length === 0 && (
                <div style={{ padding: '24px 16px', textAlign: 'center', fontSize: '12px', color: '#8A7060', fontStyle: 'italic' }}>
                  Sin opciones disponibles
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label className="text-2xs uppercase tracking-widest font-semibold" style={{ color: '#8A7060' }}>{label}</label>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={toggle}
        className="w-full h-[42px] flex items-center justify-between pl-4 pr-3 rounded-lg text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all focus:outline-none shadow-sm"
        style={{ border: '1px solid #D9CDBF', background: '#FFFFFF', color: '#3D2B1F' }}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          size={14}
          className={`transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: isOpen ? '#C25B35' : '#8A7060' }}
        />
      </button>
      {dropdownPortal}
    </div>
  );
};

const ReportDetailModal = ({ report, onClose }) => {
  const [isClosing, setIsClosing] = React.useState(false);

  React.useEffect(() => {
    if (!report) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'auto';
    };
  }, [report, onClose]);

  if (!report) return null;

  return ReactDOM.createPortal(
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(61, 43, 31, 0.5)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div 
        className="w-full max-w-[640px] max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl relative v-fade-in"
        style={{ background: '#F5EFE6', padding: '32px', animationDuration: '200ms' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Botón cerrar */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full transition-colors"
          style={{ color: '#8A7060' }}
          onMouseEnter={e => e.currentTarget.style.color = '#3D2B1F'}
          onMouseLeave={e => e.currentTarget.style.color = '#8A7060'}
        >
          <X size={20} />
        </button>

        <div className="flex flex-col gap-6">
          {/* ENCABEZADO */}
          <div className="space-y-3 pr-8">
            <h2 className="text-[22px] font-bold leading-tight" style={{ color: '#3D2B1F' }}>
              {report.name}
            </h2>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider text-white" style={{ background: '#4A5240' }}>
                {report.area}
              </span>
              <span className="px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider text-white" style={{ background: '#C25B35' }}>
                {report.sub_area}
              </span>
            </div>
          </div>

          <div className="h-px w-full" style={{ background: '#D9CDBF', opacity: 0.5 }} />

          {/* DESCRIPCIÓN */}
          <div className="space-y-2">
            <p className="text-[13px] font-bold uppercase tracking-widest" style={{ color: '#8A7060' }}>Descripción</p>
            {report.descripcion ? (
              <p className="text-[15px] leading-relaxed" style={{ color: '#3D2B1F' }}>
                {report.descripcion}
              </p>
            ) : (
              <p className="text-[15px] italic" style={{ color: '#8A7060', opacity: 0.6 }}>
                Sin descripción disponible
              </p>
            )}
          </div>

          {/* RESPONSABLE */}
          <div className="space-y-2">
            <p className="text-[13px] font-bold uppercase tracking-widest" style={{ color: '#8A7060' }}>Responsable</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm" style={{ background: '#4A5240', color: '#F2EAE0' }}>
                {report.owner?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <span className="text-[15px] font-medium" style={{ color: '#3D2B1F' }}>{report.owner}</span>
            </div>
          </div>

          {/* SCREENSHOTS */}
          <div className="space-y-3">
            <p className="text-[13px] font-bold uppercase tracking-widest" style={{ color: '#8A7060' }}>Screenshots</p>
            {report.screenshots && report.screenshots.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {report.screenshots.map((url, idx) => (
                  <a 
                    key={idx} 
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block group overflow-hidden rounded-lg shadow-sm border border-[#D9CDBF]/30"
                    style={{ height: '160px', background: '#EDE4D8' }}
                  >
                    <img 
                      src={url} 
                      alt={`Screenshot ${idx + 1}`} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                    />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-[15px] italic" style={{ color: '#8A7060', opacity: 0.6 }}>
                Sin screenshots disponibles
              </p>
            )}
          </div>

          {/* BOTÓN ACCIÓN */}
          <div className="pt-4">
            <a
              href={report.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-4 rounded-xl text-sm font-bold text-white transition-all shadow-lg hover:brightness-110 active:scale-[0.98]"
              style={{ background: '#C25B35' }}
            >
              Abrir reporte <ExternalLink size={16} />
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ── Aplicación principal ──────────────────────────────────────────────────

function App() {
  const {
    reports, metrics, loading, error,
    search, setSearch,
    area, setArea,
    subArea, setSubArea,
    areas, subAreas,
    allReports, refresh
  } = useReports();
  
  const [selectedReport, setSelectedReport] = React.useState(null);

  const handleReset = () => {
    setSearch('');
    setArea('All');
    setSubArea('All');
  };

  // Gráfico 1: totales por área (siempre muestra todos los datos)
  const areaChartData = metrics
    ? [...metrics.reports_by_area]
        .sort((a, b) => b.count - a.count)
        .map(item => ({ name: item.area, count: item.count }))
    : [];

  // Gráfico 2: sub-áreas del área seleccionada en el filtro
  const subAreaChartData = React.useMemo(() => {
    if (!allReports || allReports.length === 0 || area === 'All') return [];
    const counts = {};
    allReports
      .filter(r => r.area === area)
      .forEach(r => { counts[r.sub_area] = (counts[r.sub_area] || 0) + 1; });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [allReports, area]);

  return (
    <div className="min-h-screen font-sans" style={{ backgroundColor: '#E8DDD0' }}>
      <AuroraBackground />
      <Header />

      <main className="container-center pt-5 pb-8 mt-6 mb-8 relative z-10">
        
        {/* ── Error state ── */}
        {error && (
          <div className="glass-card p-10 text-center v-fade-in mx-auto max-w-xl">
            <AlertTriangle className="mx-auto mb-4" style={{ color: '#C25B35' }} size={32} />
            <h2 className="text-lg font-bold mb-2" style={{ color: '#3D2B1F' }}>Error de conexión</h2>
            <p className="text-sm mb-6" style={{ color: '#8A7060' }}>{error}</p>
            <button
              onClick={refresh}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={{ color: '#3D2B1F', border: '1px solid #D9CDBF', background: 'transparent' }}
            >
              <RefreshCcw size={14} />
              Reintentar
            </button>
          </div>
        )}

        {/* ── Main grid ── */}
        {!error && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* ── Columna izquierda: Catálogo ── */}
            <div className="lg:col-span-8 flex flex-col gap-8 lg:pt-8">

              {/* KPI Cards (3 columnas) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {loading ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="h-28 animate-pulse rounded-xl" style={{ background: 'rgba(61,43,31,0.08)' }} />
                  ))
                ) : metrics ? (
                  <>
                    <MetricCard title="Reportes Activos" value={metrics.total_reports}   icon={Database}   iconColorClass="text-[#C25B35]" bgAccentClass="bg-[#C25B35]/10" delay={0}   />
                    <MetricCard title="Area"             value={metrics.areas_count}     icon={FolderOpen} iconColorClass="text-[#4A5240]" bgAccentClass="bg-[#4A5240]/10" delay={80}  />
                    <MetricCard title="Sub area"         value={metrics.sub_areas_count} icon={Layout}     iconColorClass="text-[#8A7060]" bgAccentClass="bg-[#8A7060]/10" delay={160} />
                  </>
                ) : null}
              </div>

              {/* Barra de filtros */}
              <div className="glass-card p-8 v-fade-in" style={{ background: '#F5EFE6' }}>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

                  {/* Buscar */}
                  <div className="space-y-1.5">
                    <label className="text-2xs uppercase tracking-widest font-semibold" style={{ color: '#8A7060' }}>Buscar</label>
                    <div className="relative">
                      <Search 
                        className="absolute pointer-events-none" 
                        style={{ color: '#8A7060', left: '12px', top: '50%', transform: 'translateY(-50%)' }} 
                        size={14} 
                      />
                      <input
                        type="text"
                        placeholder="Nombre, líder, área..."
                        className="w-full h-[42px] pr-3 rounded-lg text-sm focus:outline-none transition-all"
                        style={{ border: '1px solid #D9CDBF', background: '#EDE4D8', color: '#3D2B1F', paddingLeft: '40px' }}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <FilterSelect
                    label="Área"
                    value={area}
                    onSelect={val => setArea(val)}
                    options={areas.map(a => ({
                      value: a,
                      label: a === 'All' ? 'Todas las áreas' : a
                    }))}
                  />

                  <FilterSelect
                    label="Sub area"
                    value={subArea}
                    onSelect={val => setSubArea(val)}
                    options={subAreas.map(sa => ({
                      value: sa,
                      label: sa === 'All' ? 'Todas las sub áreas' : sa
                    }))}
                  />

                  <div className="flex items-end">
                    <button
                      onClick={handleReset}
                      className="w-full h-[42px] flex items-center justify-center gap-2 text-xs font-semibold rounded-lg transition-all"
                      style={{ border: '1px solid #D9CDBF', background: '#EDE4D8', color: '#8A7060' }}
                      onMouseEnter={e => { e.currentTarget.style.color = '#C25B35'; e.currentTarget.style.borderColor = '#C25B35'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = '#8A7060'; e.currentTarget.style.borderColor = '#D9CDBF'; }}
                    >
                      <RefreshCcw size={13} />
                      Limpiar filtros
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabla de reportes */}
              <div className="glass-card glass-card-no-padding overflow-hidden v-fade-in" style={{ animationDelay: '150ms', background: '#F5EFE6' }}>
                <div className="table-header-row border-b flex items-center justify-between" style={{ borderColor: '#D9CDBF' }}>
                  <p className="text-xs font-semibold" style={{ color: '#8A7060' }}>
                    Mostrando <span className="font-bold" style={{ color: '#3D2B1F' }}>{reports.length}</span> reportes
                  </p>
                  {(search || area !== 'All') && (
                    <span className="text-2xs px-2.5 py-1 rounded-full font-semibold" style={{ background: 'rgba(194,91,53,0.10)', color: '#C25B35', border: '1px solid rgba(194,91,53,0.25)' }}>
                      Filtro activo
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr style={{ background: '#4A5240' }}>
                        {['Reporte', 'Área', 'Sub area', 'Responsable', 'Acción'].map((h, i) => (
                          <th key={h} className={`px-6 py-4 text-sm font-bold uppercase tracking-widest ${i === 4 ? 'text-right' : ''}`} style={{ color: '#F2EAE0' }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                          Array(6).fill(0).map((_, i) => (
                          <tr key={i} className="animate-pulse">
                            <td colSpan={5} className="px-6 py-5">
                              <div className="h-4 rounded" style={{ background: 'rgba(61,43,31,0.08)' }} />
                            </td>
                          </tr>
                        ))
                      ) : reports.length > 0 ? (
                        reports.map((report, rowIndex) => (
                          <tr
                            key={report.id}
                            className="group transition-colors border-b"
                            style={{ borderColor: '#D9CDBF', background: rowIndex % 2 === 0 ? '#F5EFE6' : '#EDE4D8' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(194,91,53,0.08)'}
                            onMouseLeave={e => e.currentTarget.style.background = rowIndex % 2 === 0 ? '#F5EFE6' : '#EDE4D8'}
                          >
                            <td className="px-6 py-4 max-w-[280px]">
                              <button 
                                onClick={() => setSelectedReport(report)}
                                className="text-sm font-medium transition-all text-left hover:underline line-clamp-2 decoration-[#C25B35] underline-offset-2" 
                                style={{ color: '#3D2B1F' }}
                                onMouseEnter={e => e.currentTarget.style.color = '#C25B35'}
                                onMouseLeave={e => e.currentTarget.style.color = '#3D2B1F'}
                              >
                                {report.name}
                              </button>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <TableBadge area={report.area} />
                            </td>
                             <td className="px-6 py-4 whitespace-nowrap">
                              <span 
                                className="px-[14px] py-[6px] rounded-md font-bold uppercase tracking-wider border"
                                style={{ 
                                  background: 'rgba(194,91,53,0.12)', 
                                  color: '#C25B35', 
                                  borderColor: 'rgba(194,91,53,0.2)',
                                  fontSize: '13px'
                                }}
                              >
                                {report.sub_area}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full flex items-center justify-center text-3xs font-bold shrink-0" style={{ background: '#4A5240', color: '#F2EAE0' }}>
                                  {report.owner?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                <span className="text-xs whitespace-nowrap" style={{ color: '#8A7060' }}>{report.owner}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <a
                                href={report.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all"
                                style={{ border: '1px solid #D9CDBF', color: '#8A7060', background: 'transparent' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#C25B35'; e.currentTarget.style.borderColor = '#C25B35'; e.currentTarget.style.color = '#FFFFFF'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#D9CDBF'; e.currentTarget.style.color = '#8A7060'; }}
                              >
                                Abrir <ExternalLink size={11} strokeWidth={2.5} />
                              </a>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-24 text-center">
                            <div className="flex flex-col items-center gap-3 opacity-50">
                              <Search size={28} style={{ color: '#8A7060' }} />
                              <p className="text-xs" style={{ color: '#8A7060' }}>Sin resultados para los filtros aplicados</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* ── Columna derecha: Panel lateral ── */}
            <div className="lg:col-span-4 flex flex-col gap-8 lg:pt-8">

              {/* SECCIÓN 1 — Gráfico: Reportes por Área (barras verticales, siempre visible) */}
              <div className="glass-card p-8 v-fade-in" style={{ animationDelay: '80ms', background: '#F5EFE6' }}>
                <div className="flex items-center justify-between card-title-row">
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#4A5240' }}>Reportes por Área</p>
                  <TrendingUp size={14} style={{ color: '#D9CDBF' }} />
                </div>
                {loading ? (
                  <div className="h-48 animate-pulse rounded-lg" style={{ background: 'rgba(61,43,31,0.08)' }} />
                ) : (
                  <div style={{ height: '200px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={areaChartData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                        barSize={26}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#D9CDBF" opacity={0.5} />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 13, fill: '#8A7060' }}
                          axisLine={false}
                          tickLine={false}
                          interval={0}
                          angle={0}
                          textAnchor="middle"
                          height={30}
                          tickFormatter={(value) => value.length > 10 ? value.substring(0, 10) + '...' : value}
                        />
                        <YAxis
                          tick={{ fontSize: 13, fill: '#8A7060' }}
                          axisLine={false}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(61,43,31,0.04)' }}
                          contentStyle={CHART_TOOLTIP_STYLE}
                          labelStyle={{ color: '#C25B35', fontWeight: 600, marginBottom: '4px' }}
                          itemStyle={{ color: '#3D2B1F' }}
                          formatter={(value) => [`${value} reportes`, '']}
                        />
                        <Bar dataKey="count" fill="#C25B35" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* SECCIÓN 2 — Gráfico: Reportes por Sub Área (reactivo al filtro de Área) */}
              <div className="glass-card p-8 v-fade-in" style={{ animationDelay: '160ms', background: '#F5EFE6' }}>
                <div className="flex items-center justify-between card-title-row">
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#4A5240' }}>Reportes por Sub área</p>
                  <BarChart2 size={14} style={{ color: '#D9CDBF' }} />
                </div>
                {area === 'All' ? (
                  <div className="h-48 flex flex-col items-center justify-center gap-3" style={{ opacity: 0.45 }}>
                    <BarChart2 size={28} style={{ color: '#8A7060' }} />
                    <p className="text-xs text-center leading-relaxed" style={{ color: '#8A7060' }}>
                      Selecciona un área para<br />ver sus sub áreas
                    </p>
                  </div>
                ) : loading ? (
                  <div className="h-48 animate-pulse rounded-lg" style={{ background: 'rgba(61,43,31,0.08)' }} />
                ) : (
                  <div style={{ height: `${Math.max(subAreaChartData.length * 36 + 60, 200)}px` }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={subAreaChartData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                        barSize={20}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#D9CDBF" opacity={0.5} />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 13, fill: '#8A7060' }}
                          axisLine={false}
                          tickLine={false}
                          interval={0}
                          angle={0}
                          textAnchor="middle"
                          height={30}
                          tickFormatter={(value) => value.length > 10 ? value.substring(0, 10) + '...' : value}
                        />
                        <YAxis
                          tick={{ fontSize: 13, fill: '#8A7060' }}
                          axisLine={false}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(61,43,31,0.04)' }}
                          contentStyle={CHART_TOOLTIP_STYLE}
                          labelStyle={{ color: '#4A5240', fontWeight: 600, marginBottom: '4px' }}
                          itemStyle={{ color: '#3D2B1F' }}
                          formatter={(value) => [`${value} reportes`, '']}
                        />
                        <Bar dataKey="count" fill="#4A5240" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
      </main>
      
      <ReportDetailModal 
        report={selectedReport} 
        onClose={() => setSelectedReport(null)} 
      />

      <footer className="py-6 border-t relative z-10 mt-8" style={{ borderColor: '#D9CDBF' }}>
        <div className="w-[96%] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass size={12} style={{ color: '#8A7060' }} />
            <span className="text-xs" style={{ color: '#8A7060' }}>© {new Date().getFullYear()} Explorandes</span>
          </div>
          <span className="text-xs" style={{ color: '#8A7060' }}>Catálogo de Reportes</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
