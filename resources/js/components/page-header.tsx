import { Plus, Search } from 'lucide-react';

interface Props {
    eyebrow: string;
    title: string;
    searchPlaceholder?: string;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    primaryAction?: {
        label: string;
        onClick?: () => void;
    };
}

export function PageHeader({
    eyebrow,
    title,
    searchPlaceholder = 'Search…',
    searchValue,
    onSearchChange,
    primaryAction,
}: Props) {
    return (
        <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
                <div className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground">
                    {eyebrow}
                </div>
                <div className="font-serif text-2xl font-medium leading-tight text-foreground">
                    {title}
                </div>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
                {onSearchChange && (
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder={searchPlaceholder}
                            value={searchValue ?? ''}
                            onChange={(e) => onSearchChange(e.target.value)}
                            className="h-8 w-48 rounded-md border border-border bg-background pr-2 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-0 focus:outline-none"
                        />
                    </div>
                )}
                {primaryAction && (
                    <button
                        type="button"
                        onClick={primaryAction.onClick}
                        className="flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        {primaryAction.label}
                    </button>
                )}
            </div>
        </div>
    );
}
