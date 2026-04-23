type StatusStyle = { bg: string; fg: string; label: string };

const statusPalette: Record<string, StatusStyle> = {
    pending: { bg: '#faeeda', fg: '#854f0b', label: 'pending' },
    reported: { bg: '#fcebeb', fg: '#a32d2d', label: 'active' },
    finish: { bg: '#eaf3de', fg: '#3b6d11', label: 'resolved' },
};

export function IncidentStatusBadge({ status }: { status: string }) {
    const style = statusPalette[status] ?? {
        bg: '#f1ece2',
        fg: '#8a5a52',
        label: status,
    };
    return (
        <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px]"
            style={{ background: style.bg, color: style.fg }}
        >
            {style.label}
        </span>
    );
}
