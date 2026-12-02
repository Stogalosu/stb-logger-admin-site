import StopsMap from "./_components/stops-map";
import SearchStops from "./_components/search-stops";

export default function ManageStops() {
    return (
        <div className="flex flex-row h-full w-full relative">
            <SearchStops/>
            <div className="flex flex-col h-full w-[60%] items-center py-10">
                <StopsMap/>
            </div>
        </div>
    );
}