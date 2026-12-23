import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  Building2,
  MapPin,
  Car as CarIcon,
} from 'lucide-react';

const API_BASE = '/api';

type EntityTab = 'manufacturers' | 'dealers' | 'cars';
type FuelType = 'petrol' | 'diesel' | 'electric';

interface Manufacturer {
  id: number | string;
  name: string;
  country?: string | null;
}

interface Dealer {
    id: number;
    name: string;
    city: string;
    country: string;
    cars_count: number;
    staff_count: number;
    manufacturers?: { id: number; name: string }[];
    manufacturer_ids?: number[];
}

interface CarRecord {
  id: number | string;
  model: string;
  year: number;
  size: number;
  color: string;
  fuel_type: FuelType | string;
  price: number | string;
  manufacturer_id?: number | string | null;
  manufacturer?: Manufacturer | null;
}

interface EditCarsPageProps {
  onBack: () => void;
}

const extractList = <T,>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object' && 'data' in payload) {
    const data = (payload as { data?: unknown }).data;
    if (Array.isArray(data)) return data as T[];
  }
  return [];
};

const getDealerManufacturerIds = (dealer: Dealer): number[] => {
    if (Array.isArray(dealer.manufacturer_ids)) {
        return dealer.manufacturer_ids.map(Number);
    }
    if (Array.isArray(dealer.manufacturers)) {
        return dealer.manufacturers.map((m) => Number(m.id));
    }
    return [];
};

export default function EditCarsPage({ onBack }: EditCarsPageProps) {
  const [tab, setTab] = useState<EntityTab>('manufacturers');

  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [cars, setCars] = useState<CarRecord[]>([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // State of the create/edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);

  // Forms
  const [mName, setMName] = useState('');
  const [mCountry, setMCountry] = useState('');

  const [dName, setDName] = useState('');
  const [dCity, setDCity] = useState('');
  const [dCountry, setDCountry] = useState('');
  const [dCarsCount, setDCarsCount] = useState<number>(0);
  const [dStaffCount, setDStaffCount] = useState<number>(0);
  const [dManufacturerIds, setDManufacturerIds] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const [cModel, setCModel] = useState('');
  const [cYear, setCYear] = useState('2025');
  const [cSize, setCSize] = useState('2000');
  const [cColor, setCColor] = useState('black');
  const [cFuelType, setCFuelType] = useState<FuelType>('petrol');
  const [cPrice, setCPrice] = useState('25000');
  const [cManufacturerId, setCManufacturerId] = useState('');
  const [cDealerId, setCDealerId] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mRes, dRes, cRes] = await Promise.all([
        fetch(`${API_BASE}/manufacturers?per_page=200`, { headers: { Accept: 'application/json' } }),
        fetch(`${API_BASE}/dealers?per_page=200`, { headers: { Accept: 'application/json' } }),
        fetch(`${API_BASE}/cars?per_page=200`, { headers: { Accept: 'application/json' } }),
      ]);

      if (!mRes.ok || !dRes.ok || !cRes.ok) {
        throw new Error(
          `Ошибка API: manufacturers=${mRes.status}, dealers=${dRes.status}, cars=${cRes.status}`
        );
      }

      const [mJson, dJson, cJson] = await Promise.all([
        mRes.json(),
        dRes.json(),
        cRes.json(),
      ]);

      setManufacturers(extractList<Manufacturer>(mJson));
      setDealers(extractList<Dealer>(dJson));
      setCars(extractList<CarRecord>(cJson));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить данные.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Dependency checks before deletion
  const getManufacturerBlockReason = (manufacturerId: string | number): string | null => {
    const id = Number(manufacturerId);
    const linkedCars = cars.filter(
      (car) => Number(car.manufacturer?.id ?? car.manufacturer_id ?? 0) === id
    ).length;
    const linkedDealers = dealers.filter((dealer) =>
      getDealerManufacturerIds(dealer).includes(id)
    ).length;

    if (linkedCars > 0 && linkedDealers > 0) {
      return `Tthere are Dealers: ${linkedDealers}, cars: ${linkedCars}`;
    }
    if (linkedDealers > 0) {
      return `Tthere are Dealers: ${linkedDealers}`;
    }
    if (linkedCars > 0) {
      return `There are cars: ${linkedCars}`;
    }
    return null;
  };

  const getDealerBlockReason = (dealerId: string | number): string | null => {
    const id = String(dealerId);
    const linkedCars = cars.filter(
      (car) => String(car.dealer?.id ?? car.dealer_id ?? '') === id
    ).length;
    return linkedCars > 0 ? `there are cars: ${linkedCars}` : null;
  };

  const openCreateModal = () => {
    setNotice(null);
    setError(null);
    setEditingId(null);

    if (tab === 'manufacturers') {
      setMName('');
      setMCountry('');
    } else if (tab === 'dealers') {
        setDName('');
        setDCity('');
        setDCountry('');
        setDCarsCount(0);
        setDStaffCount(0);
        setDManufacturerIds([]);
        setFormError(null);
    } else {
      setCModel('');
      setCYear('2025');
      setCSize('2000');
      setCColor('black');
      setCFuelType('petrol');
      setCPrice('25000');
      setCManufacturerId(manufacturers[0] ? String(manufacturers[0].id) : '');
    }

    setModalOpen(true);
  };

  const openEditManufacturer = (item: Manufacturer) => {
    setTab('manufacturers');
    setEditingId(item.id);
    setMName(item.name ?? '');
    setMCountry(item.country ?? '');
    setModalOpen(true);
  };

    const openEditDealer = (item: Dealer) => {
        setNotice(null);
        setError(null);
        setFormError(null);
        setTab('dealers');
        setEditingId(item.id);
        setDName(item.name ?? '');
        setDCity(item.city ?? '');
        setDCountry(item.country ?? '');
        setDCarsCount(item.cars_count ?? 0);
        setDStaffCount(item.staff_count ?? 0);
        setDManufacturerIds(getDealerManufacturerIds(item));
        setModalOpen(true);
    };

  const openEditCar = (item: CarRecord) => {
    setTab('cars');
    setEditingId(item.id);
    setCModel(item.model ?? '');
    setCYear(String(item.year ?? 2025));
    setCSize(String(item.size ?? 0));
    setCColor(item.color ?? '');
    setCFuelType((item.fuel_type as FuelType) || 'petrol');
    setCPrice(String(item.price ?? 0));
    setCManufacturerId(String(item.manufacturer?.id ?? item.manufacturer_id ?? ''));
    setModalOpen(true);
  };

    const toggleDealerManufacturer = (id: number) => {
        setDManufacturerIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const extractApiError = (body: unknown, status: number): string => {
        if (body && typeof body === 'object') {
            const obj = body as { message?: unknown; errors?: Record<string, unknown> };
            if (obj.errors && typeof obj.errors === 'object') {
                const firstField = Object.values(obj.errors)[0];
                if (Array.isArray(firstField) && typeof firstField[0] === 'string') {
                    return firstField[0];
                }
            }
            if (typeof obj.message === 'string' && obj.message.trim()) {
                return obj.message;
            }
        }
        return `Save error: HTTP ${status}`;
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setNotice(null);
        setFormError(null);

        try {
            let url = '';
            let payload: Record<string, unknown> = {};

            if (tab === 'manufacturers') {
                url = editingId ? `${API_BASE}/manufacturers/${editingId}` : `${API_BASE}/manufacturers`;
                payload = {
                    name: mName.trim(),
                    country: mCountry.trim() || null,
                };
            } else if (tab === 'dealers') {
                if (dManufacturerIds.length === 0) {
                    setFormError('Выберите хотя бы одного производителя.');
                    return;
                }

                url = editingId ? `${API_BASE}/dealers/${editingId}` : `${API_BASE}/dealers`;
                payload = {
                    name: dName.trim(),
                    city: dCity.trim(),
                    country: dCountry.trim(),
                    cars_count: Number(dCarsCount),
                    staff_count: Number(dStaffCount),
                    manufacturer_ids: dManufacturerIds.map(Number),
                };
            } else {
                const parsedSize = Number.parseInt(cSize, 10);
                url = editingId ? `${API_BASE}/cars/${editingId}` : `${API_BASE}/cars`;
                payload = {
                    model: cModel.trim(),
                    year: Number(cYear),
                    size: Number.isNaN(parsedSize) ? 0 : parsedSize,
                    color: cColor.trim(),
                    fuel_type: cFuelType,
                    price: Number(cPrice),
                    manufacturer_id: cManufacturerId ? Number(cManufacturerId) : null,
                };
            }

            const res = await fetch(url, {
                method: editingId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const body = await res.json().catch(() => null);
                const message = extractApiError(body, res.status);
                if (modalOpen) {
                    setFormError(message);
                    return;
                }
                throw new Error(message);
            }

            setModalOpen(false);
            setNotice(editingId ? 'Entry updated.' : 'Entry added.');
            await loadAll();
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to save the record.';
            if (modalOpen) {
                setFormError(message);
            } else {
                setError(message);
            }
        } finally {
            setSaving(false);
        }
    };

  const handleDelete = async (entity: EntityTab, id: string | number) => {
    setError(null);
    setNotice(null);

    if (entity === 'manufacturers') {
      const reason = getManufacturerBlockReason(id);
      if (reason) {
        setError(`Removing the manufacturer is prohibited: ${reason}.`);
        return;
      }
    }

    if (entity === 'dealers') {
      const reason = getDealerBlockReason(id);
      if (reason) {
        setError(`Removing a dealer is prohibited: ${reason}.`);
        return;
      }
    }

    try {
      const res = await fetch(`${API_BASE}/${entity}/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || `Deletion error: HTTP ${res.status}`);
      }

      setNotice('Entry deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete the record.');
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/*Top navigation card for tables */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('manufacturers')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
              tab === 'manufacturers'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Manufacturers ({manufacturers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('dealers')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
              tab === 'dealers'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Dealers ({dealers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('cars')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
              tab === 'cars'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CarIcon className="w-4 h-4" />
            <span>Cars ({cars.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to the list</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div className="flex-1">{error}</div>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
          <div className="flex-1">{notice}</div>
        </div>
      )}

      {/* Table */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Loading data...</div>
        ) : tab === 'manufacturers' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Country</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {manufacturers.map((m) => {
                  const blockReason = getManufacturerBlockReason(m.id);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-xs">#{m.id}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{m.name}</td>
                      <td className="py-3.5 px-4 text-slate-700">{m.country || '—'}</td>
                      <td className="py-3.5 px-4 text-xs">
                        {blockReason ? (
                          <span className="inline-flex px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            {blockReason}
                          </span>
                        ) : (
                          <span className="text-slate-400">Can be deleted</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditManufacturer(m)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(blockReason)}
                            title={blockReason ?? 'Delete'}
                            onClick={() => void handleDelete('manufacturers', m.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                              Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : tab === 'dealers' ? (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <th className="py-3.5 px-4">ID</th>
                        <th className="py-3.5 px-4">Name</th>
                        <th className="py-3.5 px-4">City</th>
                        <th className="py-3.5 px-4">Country</th>
                        <th className="py-3.5 px-4">Cars count</th>
                        <th className="py-3.5 px-4">Staff count</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                    {dealers.map((d) => {
                        const blockReason = getDealerBlockReason(d.id);
                        return (
                            <tr key={d.id} className="hover:bg-slate-50/80 transition">
                                <td className="py-3.5 px-4 text-slate-500 font-mono text-xs">#{d.id}</td>
                                <td className="py-3.5 px-4 font-semibold text-slate-900">{d.name}</td>
                                <td className="py-3.5 px-4 text-slate-700">{d.city || '—'}</td>
                                <td className="py-3.5 px-4 text-slate-700">{d.country || '—'}</td>
                                <td className="py-3.5 px-4 text-slate-700 tabular-nums">{d.cars_count ?? 0}</td>
                                <td className="py-3.5 px-4 text-slate-700 tabular-nums">{d.staff_count ?? 0}</td>
                                <td className="py-3.5 px-4 text-xs">
                                    {blockReason ? (
                                        <span className="inline-flex px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    {blockReason}
                  </span>
                                    ) : (
                                        <span className="text-slate-400">Can be deleted</span>
                                    )}
                                </td>
                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openEditDealer(d)}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            disabled={Boolean(blockReason)}
                                            title={blockReason ?? 'Delete'}
                                            onClick={() => void handleDelete('dealers', d.id)}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Model</th>
                  <th className="py-3.5 px-4">Year</th>
                  <th className="py-3.5 px-4">Size</th>
                  <th className="py-3.5 px-4">Color</th>
                  <th className="py-3.5 px-4">Fuel</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Manufacturer</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                {cars.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4 text-slate-500 font-mono text-xs">#{c.id}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{c.model}</td>
                        <td className="py-3.5 px-4 text-slate-700">{c.year}</td>
                        <td className="py-3.5 px-4 text-slate-700">{c.size}</td>
                        <td className="py-3.5 px-4 text-slate-700">{c.color}</td>
                        <td className="py-3.5 px-4 text-slate-700">{c.fuel_type || '—'}</td>
                        <td className="py-3.5 px-4 text-slate-700 tabular-nums">{c.price ?? '—'}</td>
                        <td className="py-3.5 px-4 text-slate-700">
                            {c.manufacturer?.name ?? '—'}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => openEditCar(c)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    <Pencil className="w-3.5 h-3.5" />
                                    Изменить
                                </button>
                                <button
                                    type="button"
                                    onClick={() => void handleDelete('cars', c.id)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Удалить
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add/edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void handleSave(e)}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-lg"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">
                {editingId ? 'Editing entry' : 'New entry'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {tab === 'manufacturers' && (
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  placeholder="Manufacturer name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={mCountry}
                  onChange={(e) => setMCountry(e.target.value)}
                  placeholder="Country"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            )}

            {tab === 'dealers' && (
              <div className="space-y-3">
                  {formError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                          {formError}
                      </div>
                  )}
                <input
                  type="text"
                  required
                  value={dName}
                  onChange={(e) => setDName(e.target.value)}
                  placeholder="Dealer name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={dCity}
                    onChange={(e) => setDCity(e.target.value)}
                    placeholder="City"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={dCountry}
                    onChange={(e) => setDCountry(e.target.value)}
                    placeholder="Country"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    value={dCarsCount}
                    onChange={(e) => setDCarsCount(Number(e.target.value))}
                    placeholder="Cars count"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    value={dStaffCount}
                    onChange={(e) => setDStaffCount(Number(e.target.value))}
                    placeholder="Staff count"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-slate-600">Dealer's manufacturers</p>
                  <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 p-2 space-y-1">
                      {manufacturers.map((m) => {
                          const id = Number(m.id);
                          return (
                              <label key={id} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                  <input
                                      type="checkbox"
                                      checked={dManufacturerIds.includes(id)}
                                      onChange={() => toggleDealerManufacturer(id)}
                                  />
                                  <span>{m.name}</span>
                              </label>
                          );
                      })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'cars' && (
              <div className="space-y-3">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                      {formError}
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={cModel}
                  onChange={(e) => setCModel(e.target.value)}
                  placeholder="Модель"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    required
                    value={cYear}
                    onChange={(e) => setCYear(e.target.value)}
                    placeholder="Год"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    value={cSize}
                    onChange={(e) => setCSize(e.target.value)}
                    placeholder="Размер"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    required
                    value={cPrice}
                    onChange={(e) => setCPrice(e.target.value)}
                    placeholder="Цена"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={cColor}
                    onChange={(e) => setCColor(e.target.value)}
                    placeholder="Цвет"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <select
                    value={cFuelType}
                    onChange={(e) => setCFuelType(e.target.value as FuelType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="petrol">petrol</option>
                    <option value="diesel">diesel</option>
                    <option value="electric">electric</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                      required
                      value={cManufacturerId}
                      onChange={(e) => setCManufacturerId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                      <option value="">Select a manufacturer</option>
                      {manufacturers.map((m) => (
                          <option key={m.id} value={String(m.id)}>
                              {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                  Cancel
              </button>
              <button
                type="submit"
                disabled={saving || (tab === 'dealers' && dManufacturerIds.length === 0)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
