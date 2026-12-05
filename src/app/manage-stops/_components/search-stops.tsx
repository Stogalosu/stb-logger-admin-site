'use client';

import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { KeyRound, PenLine } from "lucide-react";
import { useState, useMemo, useDeferredValue } from "react";
import { Geometry } from "@prisma/orm-extension-postgis/geojson"

interface IndexedStop {
    id: number;
    name: string;
    _searchName: string;
    description: string | null;
    location: Geometry;
    underground: boolean;
}

export default function SearchStops({ stops }: { stops: Stop[] }) {
    const [search, setSearch] = useState('');
    const deferredSearch = useDeferredValue(search);
    const [searchType, setSearchType] = useState('name');

    const indexedStops: IndexedStop[] = useMemo(() => {
        return stops.map((stop) => ({
            ...stop,
            _searchName: stop.name.toLowerCase()
        }));
    }, [stops]);

    const filteredStops: IndexedStop[] = useMemo(() => {
        const trimmedSearch = deferredSearch.trim().toLowerCase();
        if(!trimmedSearch) return indexedStops;

        if(searchType == 'name')
            return indexedStops.filter((stop) => stop._searchName.includes(trimmedSearch));
        else
            return indexedStops.filter((stop) => stop.id.toString().includes(trimmedSearch));
    }, [indexedStops, deferredSearch, searchType]);

    return (
        <div className="flex flex-col w-[40%] gap-4 px-30 py-10">
            <div className="flex flex-col shrink-0 gap-4">
                <b className="text-3xl pb-4">Manage stops</b>
                <Input
                    id="search-stops"
                    type="text"
                    placeholder="Search a stop..."
                    onChange={(e) => setSearch(e.target.value)}
                />
                <ToggleGroup variant="outline" defaultValue={['name']}>
                    <ToggleGroupItem
                        value="name"
                        onClick={() => setSearchType('name')}
                        className="flex flex-row gap-2"
                    >
                        <PenLine/>
                        Name
                    </ToggleGroupItem>
                    <ToggleGroupItem
                        value="id"
                        onClick={() => setSearchType('id')}
                        className="flex flex-row gap-2"
                    >
                        <KeyRound/>
                        ID
                    </ToggleGroupItem>
                </ToggleGroup>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Underground</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredStops.map((stop) => (
                        <TableRow key={stop.id}>
                            <TableCell className="font-medium">{stop.id}</TableCell>
                            <TableCell>{stop.name}</TableCell>
                            <TableCell>{stop.description ?? '-'}</TableCell>
                            <TableCell>{stop.underground ? 'Yes' : 'No'}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}