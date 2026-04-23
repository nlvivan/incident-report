export interface IncidentUser {
    id: number;
    name: string;
    email: string;
}

export interface Incident {
    id: number;
    type: string;
    description: string;
    image: string | null;
    status: string;
    long: string;
    lat: string;
    user: IncidentUser;
    created_at: string;
    updated_at?: string;
}
