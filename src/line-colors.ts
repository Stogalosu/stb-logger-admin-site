export default function getLineColor(type: LineType | null | undefined) {
    switch (type) {
        case 'tram': return '#be1622';
        case 'trolleybus': return '#008d36'
        case 'bus': return '#1d71b8'
        case 'night-bus': return '#2d2e83'
        case 'subway': return '#000'
    }
    return '#000';
}