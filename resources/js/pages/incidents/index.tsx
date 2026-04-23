import { Head, Link, useForm, router } from '@inertiajs/react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
    Activity,
    CalendarDays,
    Clock,
    Eye,
    FileText,
    MapPin,
    Pencil,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
    Circle,
    MapContainer,
    Marker,
    Popup,
    TileLayer,
    useMap,
} from 'react-leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});
import {
    update as updateIncident,
    destroy as destroyIncident,
} from '@/actions/App/Http/Controllers/IncidentController';
import { show as showIncident } from '@/routes/incidents';
import { IncidentStatusBadge } from '@/components/incident-status-badge';
import {
    IncidentTypeBadge,
    incidentTypeDot,
} from '@/components/incident-type-badge';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useEchoPublic } from '@laravel/echo-react';
import AppLayout from '@/layouts/app-layout';
import { index as incidentsIndex } from '@/routes/incidents';
import type { BreadcrumbItem, Incident } from '@/types';

interface Props {
    incidents: Incident[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Incidents', href: incidentsIndex() },
];

const DEFAULT_MAP_CENTER: [number, number] = [14.5995, 120.9842];

function createTypeIcon(type: string) {
    const color = incidentTypeDot[type] ?? '#8a5a52';
    return L.divIcon({
        className: 'incident-type-marker',
        html:
            `<div style="background:${color};width:22px;height:22px;border-radius:50%;` +
            `border:3px solid #faf6ef;box-shadow:0 1px 6px rgba(0,0,0,.45)"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
    });
}

function FitBounds({ incidents }: { incidents: Incident[] }) {
    const map = useMap();
    useEffect(() => {
        if (incidents.length === 0) return;
        const points = incidents
            .map((i) => {
                const lat = parseFloat(i.lat);
                const lng = parseFloat(i.long);
                return Number.isFinite(lat) && Number.isFinite(lng)
                    ? ([lat, lng] as [number, number])
                    : null;
            })
            .filter((p): p is [number, number] => p !== null);
        if (points.length === 0) return;
        const bounds = L.latLngBounds(points);
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }, [incidents, map]);
    return null;
}

type FilterKey = 'all' | 'pending' | 'resolved';

const filterLabels: Record<FilterKey, string> = {
    all: 'All',
    pending: 'Pending',
    resolved: 'Resolved',
};

function isToday(iso: string) {
    const d = new Date(iso);
    const now = new Date();
    return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
    );
}

function withinDays(iso: string, days: number) {
    const d = new Date(iso).getTime();
    return Date.now() - d <= days * 24 * 60 * 60 * 1000;
}

export default function IncidentsIndex({ incidents }: Props) {
    const [localIncidents, setLocalIncidents] = useState<Incident[]>(incidents);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [locationOpen, setLocationOpen] = useState(false);
    const [selectedIncident, setSelectedIncident] = useState<Incident | null>(
        null,
    );
    const [filter, setFilter] = useState<FilterKey>('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        setLocalIncidents(incidents);
    }, [incidents]);

    useEchoPublic('incidents', '.IncidentCreated', (e: Incident) => {
        setLocalIncidents((prev) => [e, ...prev]);
    });

    const mappableIncidents = useMemo(
        () =>
            localIncidents.filter((i) => {
                const lat = parseFloat(i.lat);
                const lng = parseFloat(i.long);
                return Number.isFinite(lat) && Number.isFinite(lng);
            }),
        [localIncidents],
    );

    const filteredIncidents = useMemo(() => {
        const q = search.trim().toLowerCase();
        return localIncidents.filter((i) => {
            if (filter === 'pending' && i.status !== 'pending') return false;
            if (filter === 'resolved' && i.status !== 'finish') return false;
            if (!q) return true;
            return (
                i.description?.toLowerCase().includes(q) ||
                i.type?.toLowerCase().includes(q) ||
                i.user?.name?.toLowerCase().includes(q)
            );
        });
    }, [localIncidents, filter, search]);

    const stats = useMemo(() => {
        const today = localIncidents.filter((i) => isToday(i.created_at))
            .length;
        const week = localIncidents.filter((i) => withinDays(i.created_at, 7))
            .length;
        const active = localIncidents.filter((i) => i.status !== 'finish')
            .length;
        return { today, week, active };
    }, [localIncidents]);

    const mapCenter: [number, number] =
        mappableIncidents.length > 0
            ? [
                  parseFloat(mappableIncidents[0].lat),
                  parseFloat(mappableIncidents[0].long),
              ]
            : DEFAULT_MAP_CENTER;

    const editForm = useForm({ status: '' });

    function openEdit(incident: Incident) {
        setSelectedIncident(incident);
        editForm.setData({ status: incident.status });
        setEditOpen(true);
    }

    function openDelete(incident: Incident) {
        setSelectedIncident(incident);
        setDeleteOpen(true);
    }

    function openLocation(incident: Incident) {
        setSelectedIncident(incident);
        setLocationOpen(true);
    }

    function submitEdit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedIncident) return;
        editForm.patch(updateIncident(selectedIncident).url, {
            onSuccess: () => setEditOpen(false),
        });
    }

    function confirmDelete() {
        if (!selectedIncident) return;
        router.delete(destroyIncident(selectedIncident).url, {
            onSuccess: () => setDeleteOpen(false),
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Incidents" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4 md:p-6">
                <PageHeader
                    eyebrow="REPORT AN INCIDENT"
                    title="Live command center"
                    searchPlaceholder="Search incidents…"
                    searchValue={search}
                    onSearchChange={setSearch}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        eyebrow="TODAY"
                        value={stats.today}
                        footer="Reported in the last 24h"
                        icon={FileText}
                        iconBg="#fcebeb"
                        iconColor="#a32d2d"
                    />
                    <StatCard
                        eyebrow="THIS WEEK"
                        value={stats.week}
                        footer="Rolling 7-day window"
                        icon={CalendarDays}
                        iconBg="#faeeda"
                        iconColor="#854f0b"
                    />
                    <StatCard
                        eyebrow="AVG. RESPONSE"
                        value={
                            <>
                                —
                                <span className="ml-1 text-sm text-muted-foreground">
                                    min
                                </span>
                            </>
                        }
                        footer="No SLA data yet"
                        footerColor="var(--muted-foreground)"
                        icon={Clock}
                        iconBg="#e1f5ee"
                        iconColor="#0f6e56"
                    />
                    <StatCard
                        eyebrow="ACTIVE NOW"
                        value={stats.active}
                        footer={
                            stats.active > 0 ? 'Unresolved' : 'All clear'
                        }
                        footerColor={
                            stats.active > 0 ? '#993c1d' : 'var(--muted-foreground)'
                        }
                        icon={Activity}
                        iconBg="#faece7"
                        iconColor="#993c1d"
                    />
                </div>

                <div className="rounded-lg border border-border bg-card p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div className="font-serif text-base font-medium text-foreground">
                                Live incident map
                            </div>
                            <div className="mt-0.5 text-[10px] text-muted-foreground">
                                {mappableIncidents.length} mapped ·
                                real-time updates
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3 text-[10px]">
                            {Object.entries(incidentTypeDot).map(
                                ([type, color]) => (
                                    <span
                                        key={type}
                                        className="flex items-center gap-1.5 text-foreground"
                                    >
                                        <span
                                            className="inline-block h-2 w-2 rounded-full"
                                            style={{ background: color }}
                                        />
                                        {type}
                                    </span>
                                ),
                            )}
                        </div>
                    </div>
                    <div className="h-[340px] w-full overflow-hidden rounded-md">
                        <MapContainer
                            center={mapCenter}
                            zoom={13}
                            className="h-full w-full"
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <FitBounds incidents={mappableIncidents} />
                            {mappableIncidents.map((incident) => (
                                <Marker
                                    key={incident.id}
                                    position={[
                                        parseFloat(incident.lat),
                                        parseFloat(incident.long),
                                    ]}
                                    icon={createTypeIcon(incident.type)}
                                >
                                    <Popup>
                                        <div className="space-y-1">
                                            <strong>{incident.type}</strong>
                                            <div className="text-xs">
                                                {incident.description}
                                            </div>
                                            <div className="text-[11px] text-muted-foreground">
                                                {incident.user?.name} ·{' '}
                                                {incident.status}
                                            </div>
                                            <Link
                                                href={
                                                    showIncident(incident).url
                                                }
                                                className="mt-1 inline-block text-[11px] font-medium text-primary hover:underline"
                                            >
                                                View details →
                                            </Link>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div className="font-serif text-base font-medium text-foreground">
                                Recent incidents
                            </div>
                            <div className="mt-0.5 text-[10px] text-muted-foreground">
                                Last 24 hours
                            </div>
                        </div>
                        <div className="flex gap-1">
                            {(Object.keys(filterLabels) as FilterKey[]).map(
                                (key) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setFilter(key)}
                                        className={
                                            filter === key
                                                ? 'rounded border border-primary bg-primary px-2 py-1 text-[10px] font-medium text-primary-foreground'
                                                : 'rounded border border-border px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground'
                                        }
                                    >
                                        {filterLabels[key]}
                                    </button>
                                ),
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-border text-left">
                                    <Th>TYPE</Th>
                                    <Th>DESCRIPTION</Th>
                                    <Th>REPORTER</Th>
                                    <Th>STATUS</Th>
                                    <Th>COORDINATES</Th>
                                    <Th>DATE</Th>
                                    <Th className="text-right">ACTIONS</Th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredIncidents.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-2 py-8 text-center text-muted-foreground"
                                        >
                                            No incidents found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredIncidents.map((incident) => (
                                        <tr
                                            key={incident.id}
                                            className="border-b border-border/60 text-foreground last:border-0"
                                        >
                                            <td className="px-2 py-2">
                                                <IncidentTypeBadge
                                                    type={incident.type}
                                                />
                                            </td>
                                            <td className="max-w-[260px] truncate px-2 py-2">
                                                {incident.description}
                                            </td>
                                            <td className="px-2 py-2 text-muted-foreground">
                                                {incident.user?.name}
                                            </td>
                                            <td className="px-2 py-2">
                                                <IncidentStatusBadge
                                                    status={incident.status}
                                                />
                                            </td>
                                            <td className="px-2 py-2 font-mono text-[10px] whitespace-nowrap text-muted-foreground">
                                                {incident.lat}, {incident.long}
                                            </td>
                                            <td className="px-2 py-2 whitespace-nowrap text-muted-foreground">
                                                {new Date(
                                                    incident.created_at,
                                                ).toLocaleDateString(undefined, {
                                                    month: 'numeric',
                                                    day: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-2 py-2">
                                                <div className="flex justify-end gap-1">
                                                    <Link
                                                        href={
                                                            showIncident(
                                                                incident,
                                                            ).url
                                                        }
                                                        title="View"
                                                        className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border border-border text-primary transition-colors hover:bg-accent"
                                                    >
                                                        <Eye className="h-3 w-3" />
                                                    </Link>
                                                    <IconAction
                                                        title="Locate"
                                                        onClick={() =>
                                                            openLocation(
                                                                incident,
                                                            )
                                                        }
                                                    >
                                                        <MapPin className="h-3 w-3" />
                                                    </IconAction>
                                                    <IconAction
                                                        title="Edit"
                                                        onClick={() =>
                                                            openEdit(incident)
                                                        }
                                                    >
                                                        <Pencil className="h-3 w-3" />
                                                    </IconAction>
                                                    <IconAction
                                                        title="Delete"
                                                        variant="destructive"
                                                        onClick={() =>
                                                            openDelete(incident)
                                                        }
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </IconAction>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Edit Dialog */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Update Incident Status</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitEdit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-status">Status</Label>
                            <Select
                                value={editForm.data.status}
                                onValueChange={(value) =>
                                    editForm.setData('status', value)
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                    <SelectItem value="reported">
                                        Reported
                                    </SelectItem>
                                    <SelectItem value="finish">
                                        Finish
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                            >
                                Update
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Location Dialog */}
            <Dialog open={locationOpen} onOpenChange={setLocationOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Incident Location</DialogTitle>
                    </DialogHeader>
                    {selectedIncident && locationOpen && (
                        <div className="h-[400px] w-full overflow-hidden rounded-md">
                            <MapContainer
                                key={selectedIncident.id}
                                center={[
                                    parseFloat(selectedIncident.lat),
                                    parseFloat(selectedIncident.long),
                                ]}
                                zoom={50}
                                className="h-full w-full"
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <Marker
                                    position={[
                                        parseFloat(selectedIncident.lat),
                                        parseFloat(selectedIncident.long),
                                    ]}
                                >
                                    <Popup>
                                        <strong>{selectedIncident.type}</strong>
                                        <br />
                                        {selectedIncident.description}
                                    </Popup>
                                </Marker>
                                <Circle
                                    center={[
                                        parseFloat(selectedIncident.lat),
                                        parseFloat(selectedIncident.long),
                                    ]}
                                    radius={30}
                                    pathOptions={{
                                        color: '#a32d2d',
                                        weight: 1,
                                        fillColor: '#a32d2d',
                                        fillOpacity: 0.15,
                                    }}
                                />
                            </MapContainer>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setLocationOpen(false)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Incident</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        Are you sure you want to delete this incident? This
                        action cannot be undone.
                    </p>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function Th({
    children,
    className = '',
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <th
            className={`px-2 py-2 text-[9px] font-medium tracking-[0.08em] text-muted-foreground ${className}`}
        >
            {children}
        </th>
    );
}

function IconAction({
    children,
    title,
    variant = 'default',
    onClick,
}: {
    children: React.ReactNode;
    title: string;
    variant?: 'default' | 'destructive';
    onClick?: () => void;
}) {
    const base =
        'flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border cursor-pointer transition-colors';
    const styles =
        variant === 'destructive'
            ? 'border-[#f7c1c1] bg-[#fcebeb] text-destructive hover:bg-[#f8dcdc]'
            : 'border-border text-primary hover:bg-accent';
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className={`${base} ${styles}`}
        >
            {children}
        </button>
    );
}
