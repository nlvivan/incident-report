import { Head, Link, router, useForm } from '@inertiajs/react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
    CheckCircle2,
    ChevronLeft,
    Download,
    ExternalLink,
    Pencil,
} from 'lucide-react';
import { useState } from 'react';
import { Circle, MapContainer, Marker, TileLayer } from 'react-leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

import {
    destroy as destroyIncident,
    update as updateIncident,
} from '@/actions/App/Http/Controllers/IncidentController';
import { IncidentStatusBadge } from '@/components/incident-status-badge';
import {
    IncidentTypeBadge,
    incidentTypeDot,
} from '@/components/incident-type-badge';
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
import AppLayout from '@/layouts/app-layout';
import { index as incidentsIndex } from '@/routes/incidents';
import type { BreadcrumbItem, Incident } from '@/types';

interface Props {
    incident: Incident;
}

function formatIncidentRef(incident: Incident): string {
    const d = new Date(incident.created_at);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const id = String(incident.id).padStart(4, '0');
    return `INC-${y}-${m}${day}-${id}`;
}

function formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    });
}

function getInitials(name?: string): string {
    if (!name) return '??';
    return name
        .split(/\s+/)
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function IncidentShow({ incident }: Props) {
    const ref = formatIncidentRef(incident);
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Incidents', href: incidentsIndex() },
        { title: ref, href: '#' },
    ];

    const [editOpen, setEditOpen] = useState(false);
    const editForm = useForm({ status: incident.status });

    const lat = parseFloat(incident.lat);
    const lng = parseFloat(incident.long);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
    const dotColor = incidentTypeDot[incident.type] ?? '#8a5a52';

    function submitEdit(e: React.FormEvent) {
        e.preventDefault();
        editForm.patch(updateIncident(incident).url, {
            onSuccess: () => setEditOpen(false),
        });
    }

    function markResolved() {
        router.patch(
            updateIncident(incident).url,
            { status: 'finish' },
            { preserveScroll: true },
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Incident ${ref}`} />

            <div className="flex h-full flex-1 flex-col gap-4 p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <div className="mb-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <Link
                                href={incidentsIndex().url}
                                className="flex items-center gap-1 hover:text-foreground"
                            >
                                <ChevronLeft className="h-3 w-3" />
                                Incidents
                            </Link>
                            <span>/</span>
                            <span className="text-foreground">{ref}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <IncidentTypeBadge type={incident.type} />
                            <div className="font-serif text-xl font-medium leading-tight text-foreground">
                                {incident.description}
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setEditOpen(true)}
                            className="flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs text-foreground hover:bg-accent"
                        >
                            <Pencil className="h-3 w-3" />
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs text-foreground hover:bg-accent"
                        >
                            <Download className="h-3 w-3" />
                            Export
                        </button>
                        {incident.status !== 'finish' && (
                            <button
                                type="button"
                                onClick={markResolved}
                                className="flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"
                            >
                                <CheckCircle2 className="h-3 w-3" />
                                Mark resolved
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
                    <div className="flex min-w-0 flex-col gap-4">
                        <section className="rounded-lg border border-border bg-card p-4">
                            <div className="mb-3 flex items-center justify-between">
                                <div className="font-serif text-base font-medium text-foreground">
                                    Overview
                                </div>
                                <IncidentStatusBadge
                                    status={incident.status}
                                />
                            </div>
                            <p className="mb-3 text-xs leading-relaxed text-foreground">
                                {incident.description}
                            </p>
                            <div className="grid grid-cols-2 gap-3 border-t border-border/60 pt-3">
                                <Field label="REPORTED AT">
                                    {formatDateTime(incident.created_at)}
                                </Field>
                                <Field label="TYPE">
                                    <span
                                        className="inline-flex items-center gap-1.5"
                                        style={{ color: dotColor }}
                                    >
                                        <span
                                            className="h-1.5 w-1.5 rounded-full"
                                            style={{ background: dotColor }}
                                        />
                                        {incident.type}
                                    </span>
                                </Field>
                                <Field label="REPORTER">
                                    {incident.user?.name ?? '—'}
                                </Field>
                                <Field label="COORDINATES">
                                    {hasCoords ? (
                                        <span className="font-mono">
                                            {lat.toFixed(4)}°,{' '}
                                            {lng.toFixed(4)}°
                                        </span>
                                    ) : (
                                        '—'
                                    )}
                                </Field>
                            </div>
                        </section>

                        <section className="rounded-lg border border-border bg-card p-4">
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <div className="font-serif text-base font-medium text-foreground">
                                        Location
                                    </div>
                                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                                        {hasCoords
                                            ? `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`
                                            : 'No coordinates recorded'}
                                    </div>
                                </div>
                                {hasCoords && (
                                    <a
                                        href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1 text-[10px] text-primary hover:underline"
                                    >
                                        Open in maps
                                        <ExternalLink className="h-2.5 w-2.5" />
                                    </a>
                                )}
                            </div>
                            {hasCoords ? (
                                <div className="h-[260px] w-full overflow-hidden rounded-md">
                                    <MapContainer
                                        center={[lat, lng]}
                                        zoom={17}
                                        className="h-full w-full"
                                    >
                                        <TileLayer
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        />
                                        <Marker position={[lat, lng]} />
                                        <Circle
                                            center={[lat, lng]}
                                            radius={40}
                                            pathOptions={{
                                                color: dotColor,
                                                weight: 1,
                                                fillColor: dotColor,
                                                fillOpacity: 0.18,
                                            }}
                                        />
                                    </MapContainer>
                                </div>
                            ) : (
                                <div className="flex h-[200px] items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                                    No coordinates recorded
                                </div>
                            )}
                        </section>

                        <section className="rounded-lg border border-border bg-card p-4">
                            <div className="mb-3">
                                <div className="font-serif text-base font-medium text-foreground">
                                    Evidence
                                </div>
                                <div className="mt-0.5 text-[10px] text-muted-foreground">
                                    {incident.image
                                        ? '1 photo attached'
                                        : 'No photos attached'}
                                </div>
                            </div>
                            {incident.image ? (
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-border bg-muted">
                                        <img
                                            src={incident.image}
                                            alt="Incident evidence"
                                            className="h-full w-full object-cover"
                                        />
                                        <div className="absolute bottom-1 left-1 rounded bg-[rgba(61,15,21,0.85)] px-1.5 py-0.5 text-[9px] text-primary-foreground">
                                            {formatTime(incident.created_at)}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
                                    No evidence uploaded
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="flex min-w-0 flex-col gap-4">
                        <section className="rounded-lg border border-border bg-card p-4">
                            <div className="mb-3 font-serif text-base font-medium text-foreground">
                                Reporter
                            </div>
                            <div className="mb-3 flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                                    {getInitials(incident.user?.name)}
                                </div>
                                <div className="min-w-0 leading-tight">
                                    <div className="truncate text-xs font-medium text-foreground">
                                        {incident.user?.name ?? '—'}
                                    </div>
                                    <div className="text-[10px] text-muted-foreground">
                                        Citizen reporter
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1.5 border-t border-border/60 pt-3 text-[11px]">
                                <Row label="Email">
                                    {incident.user?.email ?? '—'}
                                </Row>
                                <Row label="Reporter ID">
                                    #{incident.user?.id ?? '—'}
                                </Row>
                            </div>
                        </section>

                        <section className="rounded-lg border border-border bg-card p-4">
                            <div className="mb-3 font-serif text-base font-medium text-foreground">
                                Activity timeline
                            </div>
                            <div className="relative pl-5">
                                <div className="absolute top-1 bottom-1 left-1.5 w-px bg-border" />
                                <TimelineItem
                                    color="#a32d2d"
                                    title="Report submitted"
                                    meta={`${incident.user?.name ?? 'Reporter'} · ${formatTime(incident.created_at)}`}
                                />
                                {incident.status !== 'pending' && (
                                    <TimelineItem
                                        color="#ba7517"
                                        title="Dispatched"
                                        meta="Auto-routed"
                                    />
                                )}
                                {incident.status === 'reported' && (
                                    <TimelineItem
                                        color="#185fa5"
                                        title="Responder acknowledged"
                                        meta={
                                            incident.updated_at
                                                ? formatTime(
                                                      incident.updated_at,
                                                  )
                                                : 'Pending time'
                                        }
                                    />
                                )}
                                {incident.status === 'finish' ? (
                                    <TimelineItem
                                        color="#0f6e56"
                                        title="Resolved"
                                        meta={
                                            incident.updated_at
                                                ? formatDateTime(
                                                      incident.updated_at,
                                                  )
                                                : '—'
                                        }
                                        last
                                    />
                                ) : (
                                    <TimelineItem
                                        color="transparent"
                                        borderColor="#8a5a52"
                                        title="Awaiting on-scene report"
                                        meta="Pending"
                                        muted
                                        last
                                    />
                                )}
                            </div>
                        </section>

                        <section className="rounded-lg border border-border bg-card p-4">
                            <div className="mb-3 font-serif text-base font-medium text-foreground">
                                Status
                            </div>
                            <div className="flex items-center justify-between">
                                <IncidentStatusBadge
                                    status={incident.status}
                                />
                                <button
                                    type="button"
                                    onClick={() => setEditOpen(true)}
                                    className="rounded-md border border-border bg-background px-3 py-1 text-[10px] text-foreground hover:bg-accent"
                                >
                                    Change
                                </button>
                            </div>
                        </section>

                        <section className="rounded-lg border border-border bg-card p-4">
                            <div className="mb-2 font-serif text-base font-medium text-foreground">
                                Danger zone
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    if (
                                        confirm(
                                            'Delete this incident? This cannot be undone.',
                                        )
                                    ) {
                                        router.delete(
                                            destroyIncident(incident).url,
                                            {
                                                onSuccess: () =>
                                                    router.visit(
                                                        incidentsIndex().url,
                                                    ),
                                            },
                                        );
                                    }
                                }}
                                className="w-full rounded-md border border-[#f7c1c1] bg-[#fcebeb] py-1.5 text-[11px] text-destructive hover:bg-[#f8dcdc]"
                            >
                                Delete incident
                            </button>
                        </section>
                    </div>
                </div>
            </div>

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
        </AppLayout>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <div className="mb-1 text-[9px] font-medium tracking-[0.1em] text-muted-foreground">
                {label}
            </div>
            <div className="text-xs text-foreground">{children}</div>
        </div>
    );
}

function Row({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">{label}</span>
            <span className="truncate text-foreground">{children}</span>
        </div>
    );
}

function TimelineItem({
    color,
    borderColor,
    title,
    meta,
    last,
    muted,
}: {
    color: string;
    borderColor?: string;
    title: string;
    meta: string;
    last?: boolean;
    muted?: boolean;
}) {
    return (
        <div className={`relative ${last ? '' : 'pb-3.5'}`}>
            <div
                className="absolute top-0.5 -left-[16px] h-2.5 w-2.5 rounded-full border-2 border-background"
                style={{
                    background: color,
                    borderColor: borderColor ?? 'var(--background)',
                }}
            />
            <div
                className={`text-[11px] font-medium ${muted ? 'text-muted-foreground' : 'text-foreground'}`}
            >
                {title}
            </div>
            <div className="mt-0.5 text-[10px] text-muted-foreground">
                {meta}
            </div>
        </div>
    );
}
