import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import {
    Car as CarIcon,
    Search,
    Filter,
    RotateCcw,
    AlertCircle,
    Building2,
    MapPin,
    Gauge,
    Pencil,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import EditCarsPage from './edit_cars_page';

// ============================================================
// CONFIGURATION API
// ============================================================
const API_URL = '/api/cars';
const API_DEALERS_URL = '/api/dealers';

type FuelTypeKey = 'petrol' | 'diesel' | 'electric';

interface FuelMeta {
    label: string;
    badgeClass: string;
    dotClass: string;
}

interface ManufacturerRef {
    id: number | string;
    name: string;
    country?: string | null;
    dealers?: DealerRef[];
}

interface DealerRef {
    id: number | string;
    name: string;
    city?: string | null;
    country?: string | null;
    manufacturers?: ManufacturerRef[];
}

interface CarItem {
    id: number | string;
    model: string;
    year: number;
    size: number;
    color: string;
    fuel_type: FuelTypeKey | string;
    price: number | string;
    manufacturer_id?: number | string | null;
    dealer_id?: number | string | null;
    manufacturer?: ManufacturerRef | null;
    dealer?: DealerRef | null;
}

interface PaginationMeta {
    current_page: number;
    last_page: number;
    total: number;
}

interface CarsApiResponse {
    data?: CarItem[];
    meta?: Partial<PaginationMeta>;
}

const FUEL_META: Record<FuelTypeKey, FuelMeta> = {
    petrol: {
        label: 'petrol',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        dotClass: 'bg-amber-500',
    },
    diesel: {
        label: 'diesel',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
        dotClass: 'bg-slate-600',
    },
    electric: {
        label: 'electric',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
    },
};

const COLOR_HEX: Record<string, string> = {
    white: '#ffffff',
    black: '#111827',
    silver: '#cbd5e1',
    gray: '#64748b',
    grey: '#64748b',
    red: '#dc2626',
    blue: '#2563eb',
    green: '#16a34a',
    yellow: '#eab308',
    orange: '#f97316',
    brown: '#78350f',
};

const getColorPreview = (colorName?: string | null): string => {
    if (!colorName) return '#ffffff';
    const normalized = colorName.trim().toLowerCase();
    return COLOR_HEX[normalized] ?? normalized;
};

const formatPrice = (price?: number | string | null): string => {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 2,
    }).format(Number(price) || 0);
};

export default function App() {
    const [view, setView] = useState<'list' | 'edit'>('list');

    const [cars, setCars] = useState<CarItem[]>([]);
    const [dealers, setDealers] = useState<DealerRef[]>([]);
    const [page, setPage] = useState<number>(1);
    const [perPage] = useState<number>(15);
    const [meta, setMeta] = useState<PaginationMeta>({
        current_page: 1,
        last_page: 1,
        total: 0,
    });

    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState<string>('');
    const [manufacturerFilter, setManufacturerFilter] = useState<string>('');
    const [dealerFilter, setDealerFilter] = useState<string>('');
    const [fuelFilter, setFuelFilter] = useState<string>('');
    const [colorFilter, setColorFilter] = useState<string>('');

    const fetchCars = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            params.set('page', String(page));
            params.set('per_page', String(perPage));

            if (search.trim()) params.set('model', search.trim());
            if (manufacturerFilter) params.set('manufacturer_id', manufacturerFilter);
            if (dealerFilter) params.set('dealer_id', dealerFilter);
            if (fuelFilter) params.set('fuel_type', fuelFilter);
            if (colorFilter.trim()) params.set('color', colorFilter.trim());

            const response = await fetch(`${API_URL}?${params.toString()}`, {
                headers: { Accept: 'application/json' },
                signal,
            });

            if (!response.ok) {
                throw new Error(`Server error: HTTP ${response.status}`);
            }

            const json = (await response.json()) as
                | CarsApiResponse
                | CarItem[]
                | (Partial<CarsApiResponse> & {
                current_page?: number;
                last_page?: number;
                total?: number;
            });

            const rows = Array.isArray(json) ? json : json.data ?? [];
            const responseMeta = Array.isArray(json)
                ? undefined
                : json.meta ?? {
                current_page: json.current_page,
                last_page: json.last_page,
                total: json.total,
            };

            setCars(rows);
            setMeta({
                current_page: responseMeta?.current_page ?? page,
                last_page: responseMeta?.last_page ?? 1,
                total: responseMeta?.total ?? rows.length,
            });
        } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
                return;
            }
            setCars([]);
            setError(
                err instanceof Error
                    ? err.message
                    : `Не удалось загрузить данные с ${API_URL}. Проверьте работу backend.`
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [page, perPage, search, manufacturerFilter, dealerFilter, fuelFilter, colorFilter]);

    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            try {
                const response = await fetch(API_DEALERS_URL, {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });
                if (!response.ok) return;

                const json: unknown = await response.json();
                const list = Array.isArray(json)
                    ? (json as DealerRef[])
                    : json && typeof json === 'object' && Array.isArray((json as { data?: unknown }).data)
                        ? ((json as { data: DealerRef[] }).data)
                        : [];

                setDealers(list);
            } catch (err) {
                if (err instanceof DOMException && err.name === 'AbortError') return;
            }
        })();

        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (view !== 'list') return;
        const controller = new AbortController();
        void fetchCars(controller.signal);
        return () => controller.abort();
    }, [view, fetchCars]);

    const manufacturerOptions = useMemo(() => {
        const map = new Map<string, { id: string; name: string; country: string }>();
        cars.forEach((car) => {
            const m = car.manufacturer;
            const id = m?.id ?? car.manufacturer_id;
            if (id !== null && id !== undefined && !map.has(String(id))) {
                map.set(String(id), {
                    id: String(id),
                    name: m?.name ?? `Manufacturer #${id}`,
                    country: m?.country ?? '',
                });
            }
        });
        return Array.from(map.values());
    }, [cars]);

    const dealerOptions = useMemo(() => {
        return dealers.map((d) => ({
            id: String(d.id),
            name: d.name,
            city: d.city ?? '',
        }));
    }, [dealers]);

    const colorOptions = useMemo(() => {
        const set = new Set<string>(
            cars
                .map((car) => (car.color ? car.color.trim().toLowerCase() : ''))
                .filter((value): value is string => Boolean(value))
        );
        return Array.from(set).sort();
    }, [cars]);

    const hasActiveFilters = Boolean(
        search.trim() || manufacturerFilter || dealerFilter || fuelFilter || colorFilter.trim()
    );

    const resetFilters = () => {
        setSearch('');
        setManufacturerFilter('');
        setDealerFilter('');
        setFuelFilter('');
        setColorFilter('');
        setPage(1);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                            <CarIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold tracking-tight leading-none">Super_cars</h1>
                            <p className="text-xs text-slate-500 mt-0.5">List of vehicles from the database</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setView((prev) => (prev === 'edit' ? 'list' : 'edit'))}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
                    >
                        <Pencil className="w-4 h-4" />
                        <span>{view === 'edit' ? 'To the list' : 'Editing'}</span>
                    </button>
                </div>
            </header>

            {view === 'edit' ? (
                <EditCarsPage onBack={() => setView('list')} />
            ) : (
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                <Filter className="w-4 h-4 text-slate-400" />
                                <span>Filters</span>
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Reset
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                            <div className="relative">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Search by model..."
                                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-slate-400"
                                />
                            </div>

                            <select
                                value={manufacturerFilter}
                                onChange={(e) => {
                                    setManufacturerFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-slate-400"
                            >
                                <option value="">All manufacturers</option>
                                {manufacturerOptions.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name}
                                        {m.country ? ` (${m.country})` : ''} </option> ))} </select>  <select value={dealerFilter} onChange={(e) => { setDealerFilter(e.target.value); setPage(1); }} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-slate-400" > <option value="">All dealers</option> {dealerOptions.map((d) => ( <option key={d.id} value={d.id}> {d.name} {d.city ? ` (${d.city})` : ''}
                            </option>
                        ))}
                        </select>

                            <select
                                value={fuelFilter}
                                onChange={(e) => {
                                    setFuelFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-slate-400"
                            >
                                <option value="">Any fuel</option>
                                <option value="petrol">petrol</option>
                                <option value="diesel">diesel</option>
                                <option value="electric">electric</option>
                            </select>

                            <select
                                value={colorFilter}
                                onChange={(e) => {
                                    setColorFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm capitalize focus:bg-white focus:outline-none focus:border-slate-400"
                            >
                                <option value="">All colors</option>
                                {colorOptions.map((color) => (
                                    <option key={color} value={color} className="capitalize">
                                        {color}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </section>

                    {error && (
                        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                            <div className="flex-1">
                                <p className="font-medium">Error loading from API</p>
                                <p className="text-rose-700 mt-0.5">{error}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => void fetchCars()}
                                className="text-xs font-semibold underline hover:text-rose-950"
                            >
                                Repeat
                            </button>
                        </div>
                    )}

                    <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        {loading ? (
                            <div className="p-12 text-center text-sm text-slate-500">Loading from the database...</div>
                        ) : cars.length === 0 ? (
                            <div className="p-12 text-center">
                                <CarIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                                <p className="text-sm font-medium text-slate-700">No records found</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    Check the filters or whether there is any data in the `cars` table.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        <th className="py-3.5 px-4">ID</th>
                                        <th className="py-3.5 px-4">Модель</th>
                                        <th className="py-3.5 px-4">Год</th>
                                        <th className="py-3.5 px-4">Размер</th>
                                        <th className="py-3.5 px-4">Цвет</th>
                                        <th className="py-3.5 px-4">Топливо</th>
                                        <th className="py-3.5 px-4 text-right">Цена</th>
                                        <th className="py-3.5 px-4">Производитель</th>
                                        <th className="py-3.5 px-4">Дилер</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                    {cars.map((car) => {
                                        const fuelKey = car.fuel_type as FuelTypeKey;
                                        const fuel = FUEL_META[fuelKey] ?? {
                                            label: car.fuel_type || '—',
                                            badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
                                            dotClass: 'bg-slate-400',
                                        };

                                        return (
                                            <tr key={car.id} className="hover:bg-slate-50/80 transition">
                                                <td className="py-3.5 px-4 text-slate-500 font-mono text-xs">
                                                    #{car.id}
                                                </td>
                                                <td className="py-3.5 px-4 font-semibold text-slate-900">
                                                    {car.model}
                                                </td>
                                                <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                                                    {car.year}
                                                </td>
                                                <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1.5">
                                                  <Gauge className="w-3.5 h-3.5 text-slate-400" />
                                                    {car.size}
                                                </span>
                                                                    </td>
                                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-2">
                                                  <span
                                                      className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                                                      style={{ backgroundColor: getColorPreview(car.color) }}
                                                  />
                                                  <span className="capitalize text-slate-700">{car.color}</span>
                                                </span>
                                                                    </td>
                                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${fuel.badgeClass}`}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full ${fuel.dotClass}`} />
                                                    {fuel.label}
                                                </span>
                                                </td>
                                                    <td className="py-3.5 px-4 text-right font-semibold text-slate-900 whitespace-nowrap">
                                                        {formatPrice(car.price)}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {car.manufacturer ? (
                                                            <div className="inline-flex items-center gap-1.5 text-slate-800">
                                                                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                <span>{car.manufacturer.name}</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-400">—</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {(() => {
                                                            const linkedDealers =
                                                                car.manufacturer?.dealers &&
                                                                car.manufacturer.dealers.length > 0
                                                                    ? car.manufacturer.dealers
                                                                    : car.dealer
                                                                        ? [car.dealer]
                                                                        : [];

                                                            if (linkedDealers.length === 0) {
                                                                return <span className="text-slate-400">—</span>;
                                                            }

                                                            return (
                                                                <div className="inline-flex items-center gap-1.5 text-slate-800">
                                                                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                    <span>
                                                                            {linkedDealers.map((d) => d.name).join(', ')}
                                                                        </span>
                                                                </div>
                                                            );
                                                        })()}
                                                    </td>
                                                </tr>
                                        );
                                    })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {meta.last_page > 1 && (
                            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-600">
                <span>
                  Страница {meta.current_page} из {meta.last_page} · Всего: {meta.total}
                </span>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        disabled={page <= 1}
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                                    >
                                        <ChevronLeft className="w-3.5 h-3.5" />
                                        Назад
                                    </button>
                                    <button
                                        type="button"
                                        disabled={page >= meta.last_page}
                                        onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                                    >
                                        Вперёд
                                        <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                </main>
            )}
        </div>
    );
}

const rootElement = document.getElementById('root');
if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
}
