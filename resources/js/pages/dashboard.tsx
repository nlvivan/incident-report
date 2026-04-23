import { Head } from '@inertiajs/react';
import {
    Activity,
    CalendarDays,
    Clock,
    FileText,
} from 'lucide-react';
import { useMemo } from 'react';
import { IncidentStatusBadge } from '@/components/incident-status-badge';
import { IncidentTypeBadge } from '@/components/incident-type-badge';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, Incident } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
    },
];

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

interface Props {
    incidents?: Incident[];
}

export default function Dashboard({ incidents = [] }: Props) {
    const stats = useMemo(() => {
        const today = incidents.filter((i) => isToday(i.created_at)).length;
        const week = incidents.filter((i) => withinDays(i.created_at, 7))
            .length;
        const active = incidents.filter((i) => i.status !== 'finish').length;
        return { today, week, active };
    }, [incidents]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4 md:p-6">
                <PageHeader
                    eyebrow="OVERVIEW"
                    title="Live command center"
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
                        icon={Clock}
                        iconBg="#e1f5ee"
                        iconColor="#0f6e56"
                    />
                    <StatCard
                        eyebrow="ACTIVE NOW"
                        value={stats.active}
                        footer={stats.active > 0 ? 'Unresolved' : 'All clear'}
                        footerColor={
                            stats.active > 0
                                ? '#993c1d'
                                : 'var(--muted-foreground)'
                        }
                        icon={Activity}
                        iconBg="#faece7"
                        iconColor="#993c1d"
                    />
                </div>

                <div className="rounded-lg border border-border bg-card p-4">
                    <div className="mb-3">
                        <div className="font-serif text-base font-medium text-foreground">
                            Recent incidents
                        </div>
                        <div className="mt-0.5 text-[10px] text-muted-foreground">
                            Latest {incidents.length} reports
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-border text-left">
                                    <th className="px-2 py-2 text-[9px] font-medium tracking-[0.08em] text-muted-foreground">
                                        TYPE
                                    </th>
                                    <th className="px-2 py-2 text-[9px] font-medium tracking-[0.08em] text-muted-foreground">
                                        DESCRIPTION
                                    </th>
                                    <th className="px-2 py-2 text-[9px] font-medium tracking-[0.08em] text-muted-foreground">
                                        REPORTER
                                    </th>
                                    <th className="px-2 py-2 text-[9px] font-medium tracking-[0.08em] text-muted-foreground">
                                        STATUS
                                    </th>
                                    <th className="px-2 py-2 text-[9px] font-medium tracking-[0.08em] text-muted-foreground">
                                        DATE
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {incidents.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-2 py-8 text-center text-muted-foreground"
                                        >
                                            No incidents yet.
                                        </td>
                                    </tr>
                                ) : (
                                    incidents.map((incident) => (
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
                                            <td className="px-2 py-2 whitespace-nowrap text-muted-foreground">
                                                {new Date(
                                                    incident.created_at,
                                                ).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
