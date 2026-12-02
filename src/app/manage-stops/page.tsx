import StopsMap from "./_components/stops-map";
import SearchStops from "./_components/search-stops";
import { getStops } from "@/actions/stops";

export default async function ManageStops() {
    const stops = await getStops();

    return (
        <div className="flex flex-row h-full w-full relative">
            <SearchStops stops={stops}/>
            <div className="flex flex-col h-full w-[60%] items-center py-10">
                <StopsMap/>
            </div>
        </div>
    );
}