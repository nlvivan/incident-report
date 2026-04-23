import { useEchoPublic } from '@laravel/echo-react';
import { router } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { index as incidentsIndex } from '@/routes/incidents';
import type { Incident } from '@/types';

const typeColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    Fire: 'destructive',
    Crime: 'destructive',
    Incident: 'secondary',
    Rescue: 'default',
    Disaster: 'destructive',
};

const FALLBACK_SOUND = '/sounds/alert.wav';
const typeSounds: Record<string, string> = {
    Fire: '/sounds/fire.wav',
    Crime: '/sounds/crime.wav',
    Incident: '/sounds/incident.wav',
    Rescue: '/sounds/rescue.wav',
    Disaster: '/sounds/disaster.wav',
};

export function IncidentNotification() {
    const [queue, setQueue] = useState<Incident[]>([]);
    const audioCache = useRef<Record<string, HTMLAudioElement>>({});

    useEffect(() => {
        const sources = Array.from(
            new Set([...Object.values(typeSounds), FALLBACK_SOUND]),
        );
        sources.forEach((src) => {
            const a = new Audio(src);
            a.load();
            audioCache.current[src] = a;
        });

        // Unlock audio playback on first user interaction
        const unlock = () => {
            Object.values(audioCache.current).forEach((a) => {
                a.play()
                    .then(() => {
                        a.pause();
                        a.currentTime = 0;
                    })
                    .catch(() => {});
            });
            document.removeEventListener('click', unlock);
        };
        document.addEventListener('click', unlock);

        return () => document.removeEventListener('click', unlock);
    }, []);

    const playForType = useCallback((type: string) => {
        const src = typeSounds[type] ?? FALLBACK_SOUND;
        const primary = audioCache.current[src];
        const fallback = audioCache.current[FALLBACK_SOUND];
        const audio = primary ?? fallback;
        if (!audio) return;
        audio.currentTime = 0;
        audio.play().catch(() => {
            // Primary failed (e.g. per-type file missing) — fall back to alert.wav
            if (fallback && fallback !== audio) {
                fallback.currentTime = 0;
                fallback.play().catch(() => {});
            }
        });
    }, []);

    useEchoPublic('incidents', '.IncidentCreated', (data: Incident) => {
        setQueue((prev) => [...prev, data]);
        playForType(data.type);
    });

    const current = queue[0] ?? null;
    const open = current !== null;

    const dismiss = useCallback(() => {
        setQueue((prev) => prev.slice(1));
    }, []);

    const viewIncidents = useCallback(() => {
        setQueue([]);
        router.visit(incidentsIndex());
    }, []);

    return (
        <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) dismiss(); }}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        <DialogTitle>New Incident Reported</DialogTitle>
                    </div>
                    <DialogDescription>
                        A new incident has been reported and requires attention.
                        {queue.length > 1 && (
                            <span className="ml-1 font-medium">
                                (1 of {queue.length} pending)
                            </span>
                        )}
                    </DialogDescription>
                </DialogHeader>
                {current && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <Badge variant={typeColors[current.type] ?? 'outline'}>
                                {current.type}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                                {new Date(current.created_at).toLocaleString()}
                            </span>
                        </div>
                        <p className="text-sm">{current.description}</p>
                        {current.image && (
                            <img
                                src={current.image}
                                alt="Incident"
                                className="max-h-48 rounded-md object-cover"
                            />
                        )}
                        <p className="text-xs text-muted-foreground">
                            Reported by: {current.user?.name ?? 'Unknown'}
                        </p>
                    </div>
                )}
                <DialogFooter>
                    <Button variant="outline" onClick={dismiss}>
                        {queue.length > 1 ? 'Next' : 'Dismiss'}
                    </Button>
                    <Button onClick={viewIncidents}>View Incidents</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
