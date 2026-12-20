import { Geometry } from '@prisma/orm-extension-postgis/geojson';

declare global {
    // enum LineType {
    //     Tram = "tram",
    //     Trolleybus = "trolleybus",
    //     Bus = "bus",
    //     NightBus = "night-bus",
    //     Subway = "subway"
    // }
    type LineType = "tram" | "trolleybus" | "bus" | "night-bus" | "subway";

    interface Line {
        id: number;
        name: string;
        type: LineType;
    }

    interface RouteVariant {
        id: number;
        lineId: number;
        direction: string;
        name: string;
        scheduleType: string;
        path: Geometry;
    }

    interface Stop {
        id: number;
        name: string;
        description: string | null;
        location: Geometry;
        underground: boolean;
    }

    interface RouteStop {
        variantId: number;
        stopId: number;
        sequence: number;
        fraction: number;
    }

    interface LineData {
        line: Line;
        variants: {
            data: RouteVariant,
            stops: {
                routeStop: RouteStop,
                stop: Stop
            }[]
        }[];
    }

    interface NewLineData {
        line: Line | null;
        varName: string | null;
        outbound: RouteVariant | null;
        inbound: RouteVariant | null;
        routeStops: [RouteStop[], RouteStop[]] | null;
    }

    interface NewLineContextType {
        data: NewLineData;
        setData: React.Dispatch<React.SetStateAction<NewLineData>>;
        loaded: boolean;
        clearCache: () => void;
    }
}

export {};