import type { LucideIcon } from 'lucide-react';

interface Props {
    eyebrow: string;
    value: React.ReactNode;
    footer?: React.ReactNode;
    footerColor?: string;
    icon: LucideIcon;
    iconBg: string;
    iconColor: string;
}

export function StatCard({
    eyebrow,
    value,
    footer,
    footerColor,
    icon: Icon,
    iconBg,
    iconColor,
}: Props) {
    return (
        <div className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-start justify-between">
                <div className="text-[10px] font-medium tracking-[0.12em] text-muted-foreground">
                    {eyebrow}
                </div>
                <div
                    className="flex h-5 w-5 items-center justify-center rounded"
                    style={{ background: iconBg }}
                >
                    <Icon className="h-3 w-3" style={{ color: iconColor }} />
                </div>
            </div>
            <div className="mt-1 font-serif text-2xl font-medium leading-none text-foreground">
                {value}
            </div>
            {footer && (
                <div
                    className="mt-2 text-[10px]"
                    style={{ color: footerColor ?? 'var(--muted-foreground)' }}
                >
                    {footer}
                </div>
            )}
        </div>
    );
}
