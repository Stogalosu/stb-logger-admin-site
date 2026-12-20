'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from "react";

const NewLineContext = createContext<NewLineContextType | null>(null);

export function NewLineProvider({ children }: { children: React.ReactNode }) {
    const [data, setData] = useState<NewLineData>({ line: null, varName: null, outbound: null, inbound: null, routeStops: null });
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const savedData = localStorage.getItem('new-line-context-data');
        if(savedData)
            try {
                setData(JSON.parse(savedData));
            } catch {
                console.log('Failed to parse saved wizard data!');
            }
        setLoaded(true);
    }, []);

    useEffect(() => {
        if(loaded)
            localStorage.setItem('new-line-context-data', JSON.stringify(data));
    }, [data, loaded]);

    const clearCache = () => {
        localStorage.removeItem('new-line-context-data');
    };

    return (
        <NewLineContext value={{ data, setData, loaded, clearCache }}>
            { children }
        </NewLineContext>
    );
}

export function useNewLineContext() {
    const ctx = useContext(NewLineContext);
    if (!ctx) throw new Error("useNewLineContext must be used within NewLineProvider");
    return ctx;
}