import React, { useEffect, useMemo, useState } from 'react';
import {
  Edit3,
  Eye,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { Vehicle, VehicleStatus } from '../types/fleet';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const VehiclesPage: React.FC = () => {
  const {
    vehicles,
    setVehicles,
    drivers,
    focusedUnit,
    setFocusedUnit,
    navigate,
    confirmAction,
    showToast,
    recordAudit,
  } = useFleet();

  const [formOpen, setFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | VehicleStatus>('ALL');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [isEditingDrawer, setIsEditingDrawer] = useState(false);
  const [showFloatingAdd, setShowFloatingAdd] = useState(false);

  // Add Vehicle Form state
  const [unitNumber, setUnitNumber] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [model, setModel] = useState('');
  const [type, setType] = useState('6-Wheeler Closed Van');
  const [driverName, setDriverName] = useState(drivers[0]?.name || 'Mateo Santos');
  const [status, setStatus] = useState<VehicleStatus>('Available');
  const [odometer, setOdometer] = useState('15000');
  const [corridor, setCorridor] = useState('Valenzuela Main Depot');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(undefined);

  // Edit Drawer Form state
  const [editModel, setEditModel] = useState('');
  const [editPlate, setEditPlate] = useState('');
  const [editDriver, setEditDriver] = useState('');
  const [editStatus, setEditStatus] = useState<VehicleStatus>('Available');
  const [editOdometer, setEditOdometer] = useState('');
  const [editCorridor, setEditCorridor] = useState('');
  const [editPhoto, setEditPhoto] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setShowFloatingAdd(window.scrollY > 280);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (focusedUnit) {
      const match = vehicles.find((v) => v.unitNumber === focusedUnit);
      if (match) {
        openDrawer(match);
        setFocusedUnit(null);
      }
    }
  }, [focusedUnit, setFocusedUnit, vehicles]);

  const openDrawer = (v: Vehicle) => {
    setSelectedVehicle(v);
    setEditModel(v.model);
    setEditPlate(v.plateNumber);
    setEditDriver(v.driverName);
    setEditStatus(v.status);
    setEditOdometer(String(v.odometer));
    setEditCorridor(v.corridor);
    setEditPhoto(v.imageUrl);
    setIsEditingDrawer(false);
  };

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesQuery =
        !q ||
        v.unitNumber.toLowerCase().includes(q) ||
        v.plateNumber.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.driverName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || v.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [searchQuery, statusFilter, vehicles]);

  const isDirty = Boolean(unitNumber || plateNumber || model || photoPreview);

  const resetAddForm = () => {
    setUnitNumber('');
    setPlateNumber('');
    setModel('');
    setType('6-Wheeler Closed Van');
    setDriverName(drivers[0]?.name || 'Mateo Santos');
    setStatus('Available');
    setOdometer('15000');
    setCorridor('Valenzuela Main Depot');
    setPhotoPreview(undefined);
  };

  const handlePhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string | undefined) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRegisterVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedDriver = drivers.find((d) => d.name === driverName);
    const newVeh: Vehicle = {
      id: `veh-${Date.now()}`,
      unitNumber: unitNumber.trim().toUpperCase(),
      plateNumber: plateNumber.trim().toUpperCase(),
      model: model.trim(),
      type,
      driverName,
      driverInitials:
        matchedDriver?.initials ||
        driverName
          .split(' ')
          .map((p) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
      driverAvatar: matchedDriver?.avatarUrl,
      status,
      odometer: Number(odometer) || 0,
      fuelLevel: 100,
      lastUpdated: 'Just now',
      corridor: corridor.trim() || 'Valenzuela Main Depot',
      imageUrl: photoPreview,
      orcrExpiry: 'Dec 2027',
    };
    setVehicles((prev) => [newVeh, ...prev]);
    recordAudit('Fleet', 'Registered New Vehicle', `${newVeh.unitNumber} · ${newVeh.plateNumber}`, 'Notice');
    showToast('success', 'Vehicle Registered', `${newVeh.unitNumber} (${newVeh.plateNumber}) added to fleet.`);
    resetAddForm();
    setFormOpen(false);
  };

  const handleSaveDrawerEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    const matchedDriver = drivers.find((d) => d.name === editDriver);
    const updated: Vehicle = {
      ...selectedVehicle,
      model: editModel.trim(),
      plateNumber: editPlate.trim().toUpperCase(),
      driverName: editDriver,
      driverInitials: matchedDriver?.initials || selectedVehicle.driverInitials,
      driverAvatar: matchedDriver?.avatarUrl,
      status: editStatus,
      odometer: Number(editOdometer) || selectedVehicle.odometer,
      corridor: editCorridor.trim(),
      imageUrl: editPhoto,
      lastUpdated: 'Just now',
    };
    setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    setSelectedVehicle(updated);
    setIsEditingDrawer(false);
    recordAudit('Fleet', 'Updated Vehicle Record', `${updated.unitNumber} · ${updated.status}`, 'Info');
    showToast('success', 'Vehicle Updated', `${updated.unitNumber} changes saved.`);
  };

  const handleDeleteVehicle = (v: Vehicle) => {
    confirmAction({
      title: `Remove ${v.unitNumber} (${v.plateNumber})?`,
      message: `Are you sure you want to delete ${v.model} from the active Golden Choice registry?`,
      confirmLabel: 'Delete Vehicle',
      variant: 'danger',
      onConfirm: () => {
        setVehicles((prev) => prev.filter((item) => item.id !== v.id));
        if (selectedVehicle?.id === v.id) setSelectedVehicle(null);
        recordAudit('Fleet', 'Removed Vehicle Record', `${v.unitNumber} · ${v.plateNumber}`, 'Alert');
        showToast('success', 'Vehicle Removed', `${v.unitNumber} has been deleted from the registry.`);
      },
    });
  };

  const handleQuickStatus = (v: Vehicle, nextStatus: VehicleStatus) => {
    confirmAction({
      title: `Change ${v.unitNumber} Status to ${nextStatus}?`,
      message: `Update operational availability of ${v.plateNumber} from ${v.status} to ${nextStatus}.`,
      confirmLabel: `Set ${nextStatus}`,
      onConfirm: () => {
        setVehicles((prev) =>
          prev.map((item) =>
            item.id === v.id ? { ...item, status: nextStatus, lastUpdated: 'Just now' } : item
          )
        );
        if (selectedVehicle?.id === v.id) {
          setSelectedVehicle({ ...v, status: nextStatus, lastUpdated: 'Just now' });
        }
        recordAudit('Fleet', 'Changed Vehicle Status', `${v.unitNumber} → ${nextStatus}`, 'Info');
        showToast('success', 'Status Updated', `${v.unitNumber} is now ${nextStatus}.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      {/* Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">Vehicle Registry</h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Manage fleet units, registration expirations, driver assignments, and operational status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen((p) => !p)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{formOpen ? 'Close Form' : 'Add Vehicle'}</span>
        </button>
      </section>

      {/* Collapsible Inline Register New Vehicle Form */}
      {formOpen && (
        <section className="bg-surface border border-border rounded-md p-gutter-xl shadow-sm">
          <div className="flex items-center justify-between pb-gutter-md mb-gutter-lg border-b border-border">
            <div>
              <h3 className="font-headline text-headline-md text-dark-navy">
                Register New Vehicle
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Enter unit details, registration expiry, driver assignment, and upload a vehicle photo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleRegisterVehicle} className="space-y-gutter-lg">
            {/* Top Vehicle Photo Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-lg border border-border bg-background/70 p-4">
              <div className="w-28 h-20 rounded-md border border-border bg-surface flex flex-col items-center justify-center text-on-surface-variant overflow-hidden flex-shrink-0">
                {photoPreview ? (
                  <img src={photoPreview} alt="Vehicle preview" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Truck className="w-5 h-5 mb-1 opacity-60" />
                    <span className="text-[11px] font-medium">No Photo</span>
                  </>
                )}
              </div>
              <div className="space-y-1.5">
                <p className="font-label text-sm font-semibold text-dark-navy">Vehicle Photo</p>
                <p className="text-xs text-on-surface-variant">
                  Upload a clear side or front-quarter photo of the unit (JPG, PNG, or WEBP).
                </p>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-strong bg-surface text-xs font-semibold text-dark-navy hover:bg-surface-subtle cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{photoPreview ? 'Change Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, setPhotoPreview)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Unit Number <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={unitNumber}
                  onChange={(e) => setUnitNumber(e.target.value)}
                  placeholder="e.g. FL-032"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Plate Number <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value)}
                  placeholder="e.g. NGA 9042"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Vehicle Type <span className="text-danger">*</span>
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
                >
                  <option>6-Wheeler Closed Van</option>
                  <option>6-Wheeler Wing Van</option>
                  <option>10-Wheeler Wing Van</option>
                  <option>4-Wheeler Dropside</option>
                  <option>Utility Van</option>
                </select>
              </div>

              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Make &amp; Model <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Isuzu Elf NLR77"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Model Year
                </label>
                <input
                  type="number"
                  min={1990}
                  max={2030}
                  defaultValue={2024}
                  placeholder="e.g. 2024"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Assigned Driver
                </label>
                <select
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Fuel Type
                </label>
                <select className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none">
                  <option value="Diesel">Diesel</option>
                  <option value="Gasoline">Gasoline</option>
                </select>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Current Odometer (km)
                </label>
                <input
                  type="number"
                  min={0}
                  value={odometer}
                  onChange={(e) => setOdometer(e.target.value)}
                  placeholder="e.g. 42500"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Registration Expiry <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  required
                  defaultValue="2027-04-18"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Operational Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="In Use">In Use</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Notes / Remarks
                </label>
                <input
                  type="text"
                  value={corridor}
                  onChange={(e) => setCorridor(e.target.value)}
                  placeholder="Optional chassis, GPS tracker ID, or insurance notes..."
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-border">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!isDirty}
                onClick={resetAddForm}
                className="px-gutter-md py-gutter-sm rounded border border-border-strong bg-surface text-on-surface hover:bg-surface-subtle disabled:opacity-40 disabled:cursor-not-allowed font-label text-label-lg"
              >
                Reset
              </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg"
                >
                  Save Vehicle
                </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Filter Bar */}
      <section className="bg-surface border border-border rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by unit, plate, model, or driver..."
            className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | VehicleStatus)}
            aria-label="Filter by vehicle status"
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
          >
            <option value="ALL">All Statuses ({vehicles.length})</option>
            <option value="Available">Available</option>
            <option value="In Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
          </select>
          <span className="font-mono text-[12px] text-on-surface-variant">
            Showing {filteredVehicles.length} of {vehicles.length} units
          </span>
        </div>
      </section>

      {/* 3-Col Vehicle Cards Grid */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-surface border border-border rounded-md p-12 text-center">
          <p className="font-headline text-headline-md text-dark-navy">No matching vehicles</p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Adjust your search filter or register a new fleet vehicle.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-xl">
          {filteredVehicles.map((v) => (
            <article
              key={v.id}
              className="bg-surface border border-border rounded-md overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-video bg-surface-subtle overflow-hidden">
                  <ImageWithFallback
                    src={v.imageUrl}
                    alt={v.model}
                    fallbackText={v.unitNumber}
                    className="w-full h-full object-cover"
                    fallbackClassName="w-full h-full text-headline-lg bg-dark-navy text-on-dark-navy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-navy/75 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-dark-navy/90 text-on-dark-navy font-mono text-[12px] font-semibold">
                      {v.unitNumber} · {v.plateNumber}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${v.status === 'Available'
                        ? 'bg-success-container text-on-success-container'
                        : v.status === 'In Use'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-danger-container text-on-danger-container'
                        }`}
                    >
                      {v.status}
                    </span>
                  </div>
                  <p className="absolute bottom-3 left-3 right-3 text-surface font-title text-title-sm truncate">
                    {v.model}
                  </p>
                </div>

                <div className="p-gutter-lg space-y-gutter-md">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-headline text-base font-bold text-dark-navy truncate">
                        {v.model}
                      </p>
                      <span className="font-mono text-xs text-on-surface-variant flex-shrink-0">
                        {v.plateNumber}
                      </span>
                    </div>
                    <p className="font-body text-xs text-on-surface-variant truncate mt-0.5">
                      {v.type}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-x-gutter-sm gap-y-gutter-md pt-gutter-sm border-t border-border text-[12px]">
                    <div>
                      <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block mb-1">
                        Assigned Driver
                      </span>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <ImageWithFallback
                          src={v.driverAvatar}
                          alt={v.driverName}
                          fallbackText={v.driverInitials}
                          className="w-5 h-5 rounded-full object-cover border border-border flex-shrink-0"
                          fallbackClassName="w-5 h-5 rounded-full text-[9px] bg-primary-container text-dark-navy"
                        />
                        <span className="font-medium text-dark-navy truncate">
                          {v.driverName || 'Unassigned'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block mb-1">
                        Reg. Expiry
                      </span>
                      <span className="font-mono font-medium text-dark-navy">
                        {v.orcrExpiry || '2027-04-18'}
                      </span>
                    </div>
                    <div>
                      <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block mb-1">
                        Fuel / Year
                      </span>
                      <span className="font-medium text-dark-navy">
                        Diesel · 2024
                      </span>
                    </div>
                    <div>
                      <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block mb-1">
                        Odometer
                      </span>
                      <span className="font-mono font-medium text-dark-navy tabular-nums">
                        {v.odometer.toLocaleString()} km
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-gutter-lg py-gutter-md bg-background/60 border-t border-border flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openDrawer(v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>
                  {v.status === 'Available' ? (
                    <button
                      type="button"
                      onClick={() => handleQuickStatus(v, 'Maintenance')}
                      className="px-2.5 py-1.5 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
                    >
                      Set Maintenance
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleQuickStatus(v, 'Available')}
                      className="px-2.5 py-1.5 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
                    >
                      Set Available
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteVehicle(v)}
                  aria-label={`Delete ${v.unitNumber}`}
                  className="inline-flex items-center justify-center w-8 h-8 rounded text-danger hover:bg-danger-container"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Floating Add Vehicle Button */}
      {showFloatingAdd && !formOpen && (
        <button
          type="button"
          onClick={() => {
            setFormOpen(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:bg-dark-navy shadow-xl border border-dark-navy/15"
        >
          <Plus className="w-4 h-4" />
          <span className="font-label text-label-lg">Add Vehicle</span>
        </button>
      )}

      {/* Slide-Over Vehicle Details Drawer */}
      {selectedVehicle && (
        <div
          className="fixed inset-0 z-50 bg-scrim/60 flex justify-end"
          onClick={() => setSelectedVehicle(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface text-on-surface h-full border-l border-border shadow-2xl flex flex-col overflow-hidden"
          >
            <header className="px-gutter-xl py-gutter-lg border-b border-border flex items-center justify-between">
              <div>
                <p className="font-mono text-label-md text-warning font-semibold">
                  {selectedVehicle.unitNumber} · {selectedVehicle.plateNumber}
                </p>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  {selectedVehicle.model}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVehicle(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-gutter-xl space-y-gutter-lg">
              <div className="relative aspect-video rounded overflow-hidden border border-border bg-surface-subtle">
                <ImageWithFallback
                  src={isEditingDrawer ? editPhoto : selectedVehicle.imageUrl}
                  alt={selectedVehicle.model}
                  fallbackText={selectedVehicle.unitNumber}
                  className="w-full h-full object-cover"
                  fallbackClassName="w-full h-full bg-dark-navy text-on-dark-navy text-headline-lg"
                />
                {isEditingDrawer && (
                  <label className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-navy/90 text-surface text-label-md cursor-pointer hover:bg-dark-navy">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Replace Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, setEditPhoto)}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              {!isEditingDrawer ? (
                <>
                  <div className="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-background border border-border text-body-sm">
                    <div>
                      <span className="text-on-surface-variant text-[12px] block">Status</span>
                      <span className="font-semibold text-dark-navy">{selectedVehicle.status}</span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant text-[12px] block">Odometer</span>
                      <span className="font-mono font-semibold text-dark-navy tabular-nums">
                        {selectedVehicle.odometer.toLocaleString()} km
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant text-[12px] block">OR/CR Expiry</span>
                      <span className="font-mono text-dark-navy">{selectedVehicle.orcrExpiry}</span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant text-[12px] block">Corridor</span>
                      <span className="text-dark-navy">{selectedVehicle.corridor}</span>
                    </div>
                  </div>

                  <div className="p-gutter-md rounded border border-border flex items-center gap-gutter-md">
                    <ImageWithFallback
                      src={selectedVehicle.driverAvatar}
                      alt={selectedVehicle.driverName}
                      fallbackText={selectedVehicle.driverInitials}
                      className="w-11 h-11 rounded-full object-cover border border-border"
                      fallbackClassName="w-11 h-11 rounded-full bg-primary-container text-dark-navy text-title-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] text-on-surface-variant">Assigned Driver</p>
                      <p className="font-title text-title-sm text-dark-navy">
                        {selectedVehicle.driverName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVehicle(null);
                        navigate('drivers');
                      }}
                      className="text-label-md text-primary hover:underline"
                    >
                      Roster
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedUnit(selectedVehicle.unitNumber);
                        setSelectedVehicle(null);
                        navigate('gps');
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>View on GPS Map</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingDrawer(true)}
                      className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-lg"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveDrawerEdit} className="space-y-gutter-md">
                  <div className="flex items-center justify-between py-2 border-b border-border">
                    <span className="font-label text-xs font-medium text-on-surface-variant">
                      Unit Photo
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border-strong bg-surface text-xs font-medium text-dark-navy cursor-pointer hover:bg-surface-subtle">
                        <Upload className="w-3 h-3" />
                        <span>Change Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoUpload(e, setEditPhoto)}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setEditPhoto('')}
                        className="px-2.5 py-1 rounded border border-danger/40 text-xs font-medium text-danger hover:bg-danger-container"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-md">
                    <div>
                      <label className="block font-label text-label-md text-on-surface-variant mb-1">
                        Unit Number
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={selectedVehicle.unitNumber}
                        className="w-full rounded border border-border bg-background/60 px-gutter-md py-gutter-sm text-body-sm font-mono text-on-surface-variant"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-on-surface-variant mb-1">
                        Plate Number
                      </label>
                      <input
                        type="text"
                        required
                        value={editPlate}
                        onChange={(e) => setEditPlate(e.target.value)}
                        className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-label text-label-md text-on-surface-variant mb-1">
                      Make &amp; Model
                    </label>
                    <input
                      type="text"
                      required
                      value={editModel}
                      onChange={(e) => setEditModel(e.target.value)}
                      className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-md">
                    <div>
                      <label className="block font-label text-label-md text-on-surface-variant mb-1">
                        Vehicle Type
                      </label>
                      <select
                        defaultValue={selectedVehicle.type}
                        className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                      >
                        <option>6-Wheeler Closed Van</option>
                        <option>6-Wheeler Wing Van</option>
                        <option>10-Wheeler Wing Van</option>
                        <option>4-Wheeler Dropside</option>
                        <option>Utility Van</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-on-surface-variant mb-1">
                        Assigned Driver
                      </label>
                      <select
                        value={editDriver}
                        onChange={(e) => setEditDriver(e.target.value)}
                        className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                      >
                        {drivers.map((d) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(() => {
                    const drv = drivers.find((d) => d.name === editDriver);
                    if (!drv) return null;
                    return (
                      <div className="rounded-lg border border-border bg-background/70 p-3 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ImageWithFallback
                              src={drv.avatarUrl}
                              alt={drv.name}
                              fallbackText={drv.initials}
                              className="w-9 h-9 rounded-full object-cover border border-border flex-shrink-0"
                              fallbackClassName="w-9 h-9 rounded-full bg-primary-container text-dark-navy text-xs"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="font-headline text-sm font-bold text-dark-navy truncate">
                                  {drv.name}
                                </p>
                                <span className="px-1.5 py-0.5 rounded-full bg-success-container text-on-success-container text-[10px] font-semibold">
                                  {drv.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-on-surface-variant truncate">
                                Senior Fleet Driver · Mindanao Corridor
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedVehicle(null);
                              navigate('drivers');
                            }}
                            className="text-xs font-medium text-dark-navy hover:underline flex-shrink-0"
                          >
                            View Roster
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border text-[11px]">
                          <div>
                            <span className="text-[10px] uppercase text-on-surface-variant block">
                              License No.
                            </span>
                            <span className="font-mono font-medium text-dark-navy">
                              {drv.licenseNumber}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-on-surface-variant block">
                              Restriction
                            </span>
                            <span className="font-medium text-dark-navy">Prof. 1, 2, 3</span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-on-surface-variant block">
                              Contact
                            </span>
                            <span className="font-mono font-medium text-dark-navy">{drv.phone}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="grid grid-cols-2 gap-gutter-md">
                    <div>
                      <label className="block font-label text-label-md text-on-surface-variant mb-1">
                        Fuel Type
                      </label>
                      <select
                        defaultValue="Diesel"
                        className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                      >
                        <option value="Diesel">Diesel</option>
                        <option value="Gasoline">Gasoline</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-on-surface-variant mb-1">
                        Model Year
                      </label>
                      <input
                        type="number"
                        defaultValue={2024}
                        className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-md">
                    <div>
                      <label className="block font-label text-label-md text-on-surface-variant mb-1">
                        Odometer (km)
                      </label>
                      <input
                        type="number"
                        value={editOdometer}
                        onChange={(e) => setEditOdometer(e.target.value)}
                        className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-on-surface-variant mb-1">
                      Corridor / Hub
                    </label>
                    <input
                      type="text"
                      value={editCorridor}
                      onChange={(e) => setEditCorridor(e.target.value)}
                      className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-border">
                    <button
                      type="button"
                      onClick={() => setIsEditingDrawer(false)}
                      className="px-gutter-md py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
