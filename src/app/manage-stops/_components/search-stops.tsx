'use client';

import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { KeyRound, PenLine } from "lucide-react";
import { useState } from "react";

export default function SearchStops() {
    const [search, setSearch] = useState('');
    const [searchType, setSearchType] = useState('name');

    return (
        <div className="flex flex-col w-[40%] gap-4 px-30 py-10">
            <b className="text-3xl pb-6">Manage stops</b>
            <Input
                id="search-stops"
                type="text"
                placeholder="Search a stop..."
                onChange={(e) => setSearch(e.target.value)}
            />
            <ToggleGroup variant="outline" defaultValue={['name']}>
                <ToggleGroupItem value="name" className="flex flex-row gap-2">
                    <PenLine/>
                    Name
                </ToggleGroupItem>
                <ToggleGroupItem value="id" className="flex flex-row gap-2">
                    <KeyRound/>
                    ID
                </ToggleGroupItem>
            </ToggleGroup>
        </div>
    );
}