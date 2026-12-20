import StopsMap from "./_components/stops-map";
import SearchStops from "./_components/search-stops";
import UpdateStops from "./_components/update-stops";
import { getStops } from "@/actions/stops";

export const dynamic = 'force-dynamic';
export default async function ManageStops() {
    const stops = await getStops();

    return (
        <div className="flex flex-row h-full w-full relative">
            <SearchStops stops={stops}/>
            <div className="flex flex-col h-full w-[60%] items-center gap-4 py-6">
                <StopsMap stops={stops}/>
                <UpdateStops/>
            </div>
        </div>
    );
}