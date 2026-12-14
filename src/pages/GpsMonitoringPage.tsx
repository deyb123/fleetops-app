import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  Clock,
  LocateFixed,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  Plus,
  Radio,
  RefreshCw,
  ShieldCheck,
  Truck,
  Warehouse,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ASSETS } from '../data/seedData';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { MindanaoLeafletMap } from '../components/MindanaoLeafletMap';

export const GpsMonitoringPage: React.FC = () => {
  const { gpsUnits, setGpsUnits, trips, focusedUnit, setFocusedUnit, confirmAction, showToast, recordAudit } =
    useFleet();

  const [selectedUnits, setSelectedUnits] = useState<string[]>(['FL-021']);
  const [expandedOpen, setExpandedOpen] = useState(false);
  const [geofenceOpen, setGeofenceOpen] = useState(false);
  const formatSyncNow = () => {
    const d = new Date();
    const datePart = d.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    const timePart = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return `${datePart} · ${timePart}`;
  };

  const [syncText, setSyncText] = useState(formatSyncNow);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSyncText(formatSyncNow());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Inline and Expanded Pan/Zoom states
  const [inlinePan, setInlinePan] = useState({ x: 0, y: 0, zoom: 1 });
  const [expandedPan, setExpandedPan] = useState({ x: 0, y: 0, zoom: 1 });
  const dragRef = useRef<{
    target: 'inline' | 'expanded';
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  useEffect(() => {
    if (focusedUnit) {
      setSelectedUnits((prev) => (prev.includes(focusedUnit) ? prev : [...prev, focusedUnit]));
      setFocusedUnit(null);
    }
  }, [focusedUnit, setFocusedUnit]);

  const toggleUnitTrack = (unitNumber: string) => {
    setSelectedUnits((prev) =>
      prev.includes(unitNumber)
        ? prev.length > 1
          ? prev.filter((u) => u !== unitNumber)
          : prev
        : [...prev, unitNumber]
    );
  };

  const selectAllTracks = () => {
    setSelectedUnits(gpsUnits.map((u) => u.unitNumber));
  };

  const confirmPingUnit = (unitNumber: string) => {
    const target = gpsUnits.find((u) => u.unitNumber === unitNumber);
    confirmAction({
      title: `Ping GPS Transponder ${unitNumber}?`,
      message: `Send an immediate telemetry poll to ${unitNumber} (${target?.plateNumber || ''}) to refresh coordinates and speed.`,
      confirmLabel: target?.signal === 'Offline' ? 'Reconnect Unit' : 'Send Ping',
      onConfirm: () => {
        const now = new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setSyncText(`Dec 13, 2026 · ${now}`);
        setGpsUnits((prev) =>
          prev.map((u) =>
            u.unitNumber === unitNumber
              ? {
                ...u,
                signal: u.signal === 'Offline' ? 'Parked' : u.signal,
                speedKmh: u.signal === 'Offline' ? 0 : u.speedKmh,
                lastPing: 'Just now',
              }
              : u
          )
        );
        recordAudit('GPS', 'Polled GPS Transponder', `${unitNumber} · Telemetry Refreshed`, 'Info');
        showToast(
          'success',
          `${unitNumber} Telemetry Updated`,
          `Live position confirmed at ${target?.location || 'corridor'}.`
        );
      },
    });
  };

  const handlePingAll = () => {
    const now = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setSyncText(`Dec 13, 2026 · ${now}`);
    setGpsUnits((prev) => prev.map((u) => ({ ...u, lastPing: 'Just now' })));
    recordAudit('GPS', 'Pinged All Fleet Trackers', `${gpsUnits.length} Active Transponders`, 'Info');
    showToast('success', 'All Trackers Polled', '48 fleet transponders synchronized.');
  };

  const handleZoom = (target: 'inline' | 'expanded', delta: number) => {
    const setter = target === 'inline' ? setInlinePan : setExpandedPan;
    setter((prev) => ({
      ...prev,
      zoom: Math.min(2.2, Math.max(0.85, Number((prev.zoom + delta).toFixed(2)))),
    }));
  };

  const handleResetView = (target: 'inline' | 'expanded') => {
    if (target === 'inline') setInlinePan({ x: 0, y: 0, zoom: 1 });
    else setExpandedPan({ x: 0, y: 0, zoom: 1 });
  };

  const startDrag = (target: 'inline' | 'expanded', clientX: number, clientY: number) => {
    const current = target === 'inline' ? inlinePan : expandedPan;
    dragRef.current = {
      target,
      startX: clientX,
      startY: clientY,
      originX: current.x,
      originY: current.y,
    };
  };

  const onDragMove = (clientX: number, clientY: number) => {
    if (!dragRef.current) return;
    const { target, startX, startY, originX, originY } = dragRef.current;
    const dx = Math.max(-140, Math.min(140, originX + (clientX - startX)));
    const dy = Math.max(-110, Math.min(110, originY + (clientY - startY)));
    const setter = target === 'inline' ? setInlinePan : setExpandedPan;
    setter((prev) => ({ ...prev, x: dx, y: dy }));
  };

  const stopDrag = () => {
    dragRef.current = null;
  };

  const offlineUnit = gpsUnits.find((u) => u.signal === 'Offline');

  const renderMapSurface = (target: 'inline' | 'expanded', heightClass: string) => {
    const pan = target === 'inline' ? inlinePan : expandedPan;
    return (
      <div
        onMouseDown={(e) => startDrag(target, e.clientX, e.clientY)}
        onMouseMove={(e) => onDragMove(e.clientX, e.clientY)}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        className={`relative ${heightClass} bg-stone overflow-hidden select-none touch-none`}
      >
        <div
          className="absolute -inset-12 cursor-grab active:cursor-grabbing will-change-transform transition-transform duration-75"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0px) scale(${pan.zoom})`,
          }}
        >
          <ImageWithFallback
            src={ASSETS.gpsMapEditorial}
            alt="Editorial cartographic road atlas map of Luzon and Manila Bay"
            fallbackText="LUZON MAP"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent pointer-events-none" />

          {/* Multi-Unit Route Tracks SVG */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 800 440"
            preserveAspectRatio="none"
          >
            {gpsUnits.map((unit) => {
              const active = selectedUnits.includes(unit.unitNumber);
              if (!active) return null;
              return (
                <g key={unit.unitNumber}>
                  <path
                    d={unit.trackPath}
                    fill="none"
                    stroke={unit.colorHex}
                    strokeWidth="4"
                    strokeDasharray={unit.signal === 'Offline' ? '4 6' : '8 5'}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={unit.endPoint[0]}
                    cy={unit.endPoint[1]}
                    r={target === 'expanded' ? 6 : 5}
                    fill={unit.colorHex}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>

          {/* Depot Pin */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              showToast('info', 'Valenzuela Main Depot', '18 units parked · 4 loading');
            }}
            title="Valenzuela Main Depot"
            className="absolute left-[48%] top-[46%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-obsidian text-amber-bright border-2 border-ivory shadow-lg flex items-center justify-center"
          >
            <Warehouse className="w-4 h-4" />
          </button>

          {/* Interactive Unit Pins */}
          {gpsUnits.map((unit) => {
            const active = selectedUnits.includes(unit.unitNumber);
            const IconComp =
              unit.unitNumber === 'FL-021'
                ? Truck
                : unit.unitNumber === 'FL-033'
                  ? Navigation
                  : unit.unitNumber === 'FL-008'
                    ? AlertTriangle
                    : Anchor;
            const bgClass =
              unit.signal === 'Moving' && unit.unitNumber === 'FL-021'
                ? 'bg-forest text-ivory'
                : unit.signal === 'Offline'
                  ? 'bg-terracotta text-ivory'
                  : unit.unitNumber === 'FL-014'
                    ? 'bg-amber text-obsidian'
                    : 'bg-obsidian text-ivory';

            return (
              <button
                key={unit.unitNumber}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  confirmPingUnit(unit.unitNumber);
                }}
                title={`${unit.unitNumber} · ${unit.location}`}
                style={{ left: `${unit.pinLeftPct}%`, top: `${unit.pinTopPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full ${bgClass} border-2 border-ivory shadow-lg flex items-center justify-center transition-all ${active ? 'scale-110 ring-2 ring-ivory/80 opacity-100' : 'opacity-55 hover:opacity-100'
                  }`}
              >
                <IconComp className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* Floating Pan & Zoom Controls */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-ivory/95 backdrop-blur border border-stone-border rounded-lg p-1 shadow-sm">
          <button
            type="button"
            onClick={() => handleZoom(target, 0.2)}
            aria-label="Zoom in map"
            title="Zoom in"
            className="w-7 h-7 rounded flex items-center justify-center text-ink hover:bg-stone transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(target, -0.2)}
            aria-label="Zoom out map"
            title="Zoom out"
            className="w-7 h-7 rounded flex items-center justify-center text-ink hover:bg-stone transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleResetView(target)}
            aria-label="Reset map view"
            title="Reset view"
            className="px-2 h-7 rounded flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:bg-stone hover:text-ink transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Overlaid Corridor Cards */}
        <div className="absolute bottom-3 inset-x-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 pointer-events-none">
          <div className="bg-ivory/95 backdrop-blur border border-stone-border rounded-lg p-3 shadow-sm">
            <p className="font-mono text-xs text-ink">14.6942° N, 120.9842° E</p>
            <p className="font-headline text-sm font-bold text-ink mt-0.5">Valenzuela Main Depot</p>
            <p className="text-xs text-ink-muted">18 units parked · 4 loading</p>
          </div>
          <div className="bg-ivory/95 backdrop-blur border border-stone-border rounded-lg p-3 shadow-sm">
            <p className="font-mono text-xs text-forest">15.1859° N, 120.5603° E</p>
            <p className="font-headline text-sm font-bold text-ink mt-0.5">Clark Logistics Corridor</p>
            <p className="text-xs text-ink-muted">FL-021 moving at 64 km/h</p>
          </div>
          <div className="bg-ivory/95 backdrop-blur border border-stone-border rounded-lg p-3 shadow-sm">
            <p className="font-mono text-xs text-amber-dark">13.7565° N, 121.0583° E</p>
            <p className="font-headline text-sm font-bold text-ink mt-0.5">Batangas Port Terminal</p>
            <p className="text-xs text-ink-muted">FL-014 unloading bay 3</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-ink">
            Luzon Telemetry &amp; Route Atlas
          </h2>
          <p className="font-body text-body-md text-ink-muted mt-1">
            Live GPS transponder tracking across NLEX, SLEX, CALAX, and Metro Manila corridors.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setGeofenceOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-border bg-ivory text-ink hover:bg-stone text-sm font-medium transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-forest" />
            <span>Geofence Rules</span>
          </button>
          <button
            type="button"
            onClick={handlePingAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-obsidian text-ivory hover:bg-on-surface-subtle text-sm font-semibold transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-amber-bright" />
            <span>Ping All Trackers</span>
          </button>
        </div>
      </section>

      {/* Main 12-Col Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Interactive Corridor Map */}
        <div className="lg:col-span-8 bg-ivory border border-stone-border rounded-xl overflow-hidden shadow-sm flex flex-col">
          <div className="px-5 py-3.5 border-b border-stone-border flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-headline text-base font-bold text-ink">
                Philippines · Mindanao Corridor Map
              </h3>
              <p className="text-xs text-ink-muted">
                Live geofence zones: Davao Depot · GenSan Port · CDO Macabalan
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                Live Feed
              </span>
              <button
                type="button"
                onClick={() => setExpandedOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-border bg-ivory text-ink text-xs font-semibold hover:bg-stone transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5 text-ink-muted" />
                <span>Expand</span>
              </button>
            </div>
          </div>

          {/* Multi-Unit Track Filter Chips */}
          <div className="px-5 py-2.5 bg-stone/70 border-b border-stone-border flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-ink-muted mr-1">Track overlays:</span>
              {gpsUnits.map((u) => {
                const active = selectedUnits.includes(u.unitNumber);
                return (
                  <button
                    key={u.unitNumber}
                    type="button"
                    onClick={() => toggleUnitTrack(u.unitNumber)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border transition-colors ${active
                      ? 'bg-obsidian text-ivory border-obsidian font-semibold'
                      : 'bg-ivory text-ink border-stone-border hover:bg-stone'
                      }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: u.colorHex }}
                    />
                    <span>{u.unitNumber}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={selectAllTracks}
                className="px-2.5 py-1 rounded-full text-xs font-medium text-ink-muted hover:text-ink underline"
              >
                Show All
              </button>
            </div>
            <span className="text-xs text-ink-muted font-mono">
              Showing {selectedUnits.length} {selectedUnits.length === 1 ? 'track' : 'tracks'}
            </span>
          </div>

          <div className="relative w-full h-[440px]">
            <MindanaoLeafletMap
              gpsUnits={gpsUnits}
              trips={trips}
              selectedUnits={selectedUnits}
              onSelectUnit={toggleUnitTrack}
              className="w-full h-full"
            />
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[400] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="pointer-events-auto rounded-lg bg-ivory/95 backdrop-blur-sm border border-stone-border px-3 py-2 shadow-sm">
                <p className="font-mono text-[10px] font-semibold text-ink-muted">
                  7.0731° N, 125.6128° E
                </p>
                <p className="font-headline text-xs font-bold text-ink mt-0.5">
                  Davao City Main Depot
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">18 units parked · 4 loading</p>
              </div>
              <div className="pointer-events-auto rounded-lg bg-ivory/95 backdrop-blur-sm border border-stone-border px-3 py-2 shadow-sm">
                <p className="font-mono text-[10px] font-semibold text-emerald-700">
                  6.4974° N, 124.8470° E
                </p>
                <p className="font-headline text-xs font-bold text-ink mt-0.5">
                  Digos–GenSan Corridor
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">FL-021 moving at 64 km/h</p>
              </div>
              <div className="pointer-events-auto rounded-lg bg-ivory/95 backdrop-blur-sm border border-stone-border px-3 py-2 shadow-sm">
                <p className="font-mono text-[10px] font-semibold text-amber-700">
                  8.4542° N, 124.6319° E
                </p>
                <p className="font-headline text-xs font-bold text-ink mt-0.5">
                  CDO Macabalan Port
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">FL-014 unloading bay 3</p>
              </div>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-stone-border flex items-center justify-between text-xs text-ink-muted bg-stone/60">
            <span>Refresh interval: 15 seconds</span>
            <span className="font-mono text-ink tabular-nums">Last sync: {syncText}</span>
          </div>
        </div>

        {/* Right 4 Columns */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {offlineUnit && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-amber-tint border border-amber text-ink flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <Radio className="w-4 h-4 text-amber-dark flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-headline text-sm font-bold text-ink">
                    GPS Signal Lost — Unit {offlineUnit.unitNumber}
                  </p>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    Last ping recorded near {offlineUnit.location} {offlineUnit.lastPing}. Dispatchers should verify driver radio contact.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => confirmPingUnit(offlineUnit.unitNumber)}
                className="px-2.5 py-1 rounded-lg bg-obsidian text-ivory font-medium text-xs hover:bg-on-surface-subtle flex-shrink-0"
              >
                Retry Ping
              </button>
            </div>
          )}

          {/* 2x2 KPI Grid */}
          <div className="grid grid-cols-2 gap-3">
            <article className="bg-ivory border border-stone-border rounded-xl p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">Online Trackers</span>
                <Wifi className="w-4 h-4 text-forest" />
              </div>
              <p className="font-headline text-xl font-bold text-ink mt-1.5 tabular-nums">
                {offlineUnit ? '46 / 48' : '47 / 48'}
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5">95.8% fleet signal uptime</p>
            </article>

            <article className="bg-ivory border border-stone-border rounded-xl p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">In Transit</span>
                <Navigation className="w-4 h-4 text-obsidian" />
              </div>
              <p className="font-headline text-xl font-bold text-ink mt-1.5 tabular-nums">14</p>
              <p className="text-[11px] text-ink-muted mt-0.5">Avg corridor speed 58 km/h</p>
            </article>

            <article className="bg-ivory border border-stone-border rounded-xl p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">Idling &gt; 20 mins</span>
                <Clock className="w-4 h-4 text-amber-dark" />
              </div>
              <p className="font-headline text-xl font-bold text-ink mt-1.5 tabular-nums">3</p>
              <p className="text-[11px] text-ink-muted mt-0.5">Port &amp; warehouse queues</p>
            </article>

            <article className="bg-ivory border border-stone-border rounded-xl p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">Signal Offline</span>
                <WifiOff className="w-4 h-4 text-terracotta" />
              </div>
              <p className="font-headline text-xl font-bold text-ink mt-1.5 tabular-nums">
                {offlineUnit ? '2' : '1'}
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5">1 dead zone · 1 maintenance</p>
            </article>
          </div>

          {/* Recent Telemetry Events */}
          <div className="bg-ivory border border-stone-border rounded-xl p-4 flex-1">
            <div className="flex items-center justify-between pb-2.5 border-b border-stone-border">
              <h3 className="font-headline text-sm font-bold text-ink">Recent Telemetry Events</h3>
              <span className="font-mono text-xs text-ink-muted">Today</span>
            </div>
            <div className="divide-y divide-stone-border mt-1">
              <div className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-ink">FL-021 entered Clark North Gate</p>
                  <p className="text-[11px] text-ink-muted">Driver: Rico Bautista · 64 km/h</p>
                </div>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">2m ago</span>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-ink">FL-033 departed Biñan Hub</p>
                  <p className="text-[11px] text-ink-muted">Driver: Jerome Villanueva · 52 km/h</p>
                </div>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">14m ago</span>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-terracotta">FL-008 signal timeout</p>
                  <p className="text-[11px] text-ink-muted">Calamba SLEX KM-49 · 0 km/h</p>
                </div>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">45m ago</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tracked Fleet Units Table */}
      <section className="bg-ivory border border-stone-border rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-stone-border flex items-center justify-between gap-4">
          <h3 className="font-headline text-lg font-bold text-ink">Tracked Fleet Units</h3>
          <span className="text-xs text-ink-muted">
            Showing {gpsUnits.length} active transponders
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone border-b border-stone-border text-ink-muted font-mono text-[11px] uppercase">
                <th className="px-5 py-3">Unit / Plate</th>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Last Location</th>
                <th className="px-4 py-3">Speed</th>
                <th className="px-4 py-3">Signal</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-border text-sm">
              {gpsUnits.map((unit) => (
                <tr key={unit.unitNumber} className="hover:bg-stone/50">
                  <td
                    className={`px-5 py-3 font-mono text-xs tabular-nums ${unit.signal === 'Offline' ? 'text-terracotta' : 'text-ink'
                      }`}
                  >
                    {unit.unitNumber} · {unit.plateNumber}
                  </td>
                  <td className="px-4 py-3">{unit.driverName}</td>
                  <td className="px-4 py-3 text-ink-muted">{unit.location}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums">
                    {unit.speedKmh !== null ? `${unit.speedKmh} km/h` : '-- km/h'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${unit.signal === 'Moving'
                        ? 'bg-forest-tint text-forest'
                        : unit.signal === 'Offline'
                          ? 'bg-terracotta-tint text-terracotta'
                          : 'bg-amber-tint text-ink'
                        }`}
                    >
                      {unit.signal}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => confirmPingUnit(unit.unitNumber)}
                      className={`px-3 py-1 rounded border text-xs font-medium ${unit.signal === 'Offline'
                        ? 'border-terracotta text-terracotta bg-ivory hover:bg-terracotta-tint'
                        : 'border-stone-border bg-ivory hover:bg-stone text-ink'
                        }`}
                    >
                      {unit.signal === 'Offline' ? 'Reconnect' : 'Ping'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Expanded Map & Multi-Unit Track Viewer Modal */}
      {expandedOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/75 flex items-center justify-center p-4"
          onClick={() => setExpandedOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="expanded-map-title"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-6xl bg-ivory text-ink border border-stone-border rounded-2xl shadow-2xl overflow-hidden"
          >
            <header className="px-6 py-4 border-b border-stone-border flex items-center justify-between gap-4 bg-ivory">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 id="expanded-map-title" className="font-headline text-xl font-bold text-ink">
                    Luzon &amp; Metro Manila Corridor — Expanded Track View
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-forest-tint text-forest text-xs font-semibold">
                    Live Feed
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  Select a single unit or multiple units to overlay and compare route tracks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpandedOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-border bg-ivory text-ink text-xs font-semibold hover:bg-stone"
              >
                <Minimize2 className="w-3.5 h-3.5 text-ink-muted" />
                <span>Close</span>
              </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <MindanaoLeafletMap
                  gpsUnits={gpsUnits}
                  trips={trips}
                  selectedUnits={selectedUnits}
                  onSelectUnit={toggleUnitTrack}
                  className="w-full h-[500px]"
                />
              </div>
              <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-stone-border p-4 bg-stone/40 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline text-sm font-bold text-ink">
                      Active Track Layers
                    </h3>
                    <button
                      type="button"
                      onClick={selectAllTracks}
                      className="text-xs font-semibold text-amber-dark hover:underline"
                    >
                      Select All
                    </button>
                  </div>
                  <div className="space-y-2">
                    {gpsUnits.map((unit) => {
                      const checked = selectedUnits.includes(unit.unitNumber);
                      return (
                        <label
                          key={unit.unitNumber}
                          className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${checked
                            ? 'bg-ivory border-obsidian shadow-xs'
                            : 'bg-ivory/60 border-stone-border hover:bg-ivory'
                            }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleUnitTrack(unit.unitNumber)}
                            className="mt-1 rounded border-stone-border text-obsidian focus:ring-obsidian"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-ink">
                                {unit.unitNumber} · {unit.plateNumber}
                              </span>
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: unit.colorHex }}
                              />
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">{unit.location}</p>
                            <p className="font-mono text-[11px] text-ink-muted mt-0.5">
                              {unit.driverName} ·{' '}
                              {unit.speedKmh !== null ? `${unit.speedKmh} km/h` : 'Offline'}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePingAll}
                  className="w-full py-2.5 rounded-lg bg-obsidian text-ivory text-sm font-semibold hover:bg-on-surface-subtle"
                >
                  Poll Selected Transponders
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Geofence Rules Modal */}
      {geofenceOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setGeofenceOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-lg bg-ivory text-ink border border-stone-border rounded-xl shadow-2xl p-6"
          >
            <header className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-stone-border">
              <div>
                <h2 className="font-headline text-lg font-bold text-ink">Corridor Geofence Rules</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Automated alerts for depot boundaries, expressway exits, and port berths.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGeofenceOpen(false)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-ink-muted hover:bg-stone"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="space-y-3 text-sm">
              {[
                {
                  name: 'Valenzuela Main Depot Perimeter',
                  radius: '350 m radius · Karuhatan',
                  rule: 'Auto-log Arrival & Departure',
                },
                {
                  name: 'Clark Freeport Logistics Hub',
                  radius: '600 m radius · Mabalacat',
                  rule: 'Notify Dispatcher on Entry',
                },
                {
                  name: 'Batangas Port Pier Terminal',
                  radius: '500 m radius · Pier 2 & 3',
                  rule: 'Alert if Idle > 45 mins',
                },
                {
                  name: 'Off-Corridor Deviation Alert',
                  radius: '2.5 km buffer · NLEX / SLEX',
                  rule: 'Immediate SMS + Audit Flag',
                },
              ].map((g) => (
                <div
                  key={g.name}
                  className="p-3 rounded-lg bg-stone/60 border border-stone-border flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-ink">{g.name}</p>
                    <p className="text-xs text-ink-muted">{g.radius}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-forest-tint text-forest text-xs font-medium whitespace-nowrap">
                    {g.rule}
                  </span>
                </div>
              ))}
            </div>
            <footer className="flex justify-end pt-4 mt-4 border-t border-stone-border">
              <button
                type="button"
                onClick={() => setGeofenceOpen(false)}
                className="px-4 py-2 rounded-lg bg-obsidian text-ivory text-sm font-semibold"
              >
                Done
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};
