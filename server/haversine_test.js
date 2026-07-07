function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

function haversineDistance(coord1, coord2) {
    const R = 6371000; // Radius of Earth in meters

    const lat1 = toRadians(coord1.lat);
    const lon1 = toRadians(coord1.lon);
    const lat2 = toRadians(coord2.lat);
    const lon2 = toRadians(coord2.lon);

    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

// Example usage
const coord1 = { lat: 23.016684039558474, lon: 72.47134363768454 }; // Coordinate 1
const coord2 = { lat: 23.0168974582334, lon: 72.47126765491677 }; // Coordinate 2

console.log("Distance:", haversineDistance(coord1, coord2), "meters");

module.exports = haversineDistance;
