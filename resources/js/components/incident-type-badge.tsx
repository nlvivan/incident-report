type TypeStyle = { bg: string; fg: string };

export const incidentTypePalette: Record<string, TypeStyle> = {
    Fire: { bg: '#a32d2d', fg: '#fcebeb' },
    Crime: { bg: '#6b1c2b', fg: '#f5e6d3' },
    Incident: { bg: '#ba7517', fg: '#faeeda' },
    Rescue: { bg: '#185fa5', fg: '#e6f1fb' },
    Disaster: { bg: '#3b6d11', fg: '#eaf3de' },
};

export const incidentTypeDot: Record<string, string> = {
    Fire: '#a32d2d',
    Crime: '#6b1c2b',
    Incident: '#ba7517',
    Rescue: '#185fa5',
    Disaster: '#3b6d11',
};

export function IncidentTypeBadge({ type }: { type: string }) {
    const style = incidentTypePalette[type] ?? {
        bg: '#8a5a52',
        fg: '#faf6ef',
    };
    return (
        <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{ background: style.bg, color: style.fg }}
        >
            {type}
        </span>
    );
}
