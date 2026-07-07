const gdal = require('gdal-async');

/**
 * Calculates the Haversine distance between two latitude-longitude points.
 * @param {number} lat1 - Latitude of first point.
 * @param {number} lon1 - Longitude of first point.
 * @param {number} lat2 - Latitude of second point.
 * @param {number} lon2 - Longitude of second point.
 * @returns {number} - Distance in meters.
 */

// Function to calculate distance between two lat/long points using the Haversine formula
const haversineDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180; // Convert latitude to radians
    const φ2 = (lat2 * Math.PI) / 180; // Convert latitude to radians
    const Δφ = ((lat2 - lat1) * Math.PI) / 180; // Difference in latitude
    const Δλ = ((lon2 - lon1) * Math.PI) / 180; // Difference in longitude
  
    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  
    const c = 2 * Math.asin(Math.sqrt(a));
  
    const distance = R * c; // Distance in meters
    return distance;
};


const calculateWidth = (coordinates) => {
    console.log("Raw pixel coordinates:", coordinates);

    // Open a GDAL spatial reference
    const sourceSRS = gdal.SpatialReference.fromEPSG(3857);
    const targetSRS = gdal.SpatialReference.fromEPSG(4326); // Convert to lat/lon (WGS 84)

    // Create coordinate transformation
    const transform = new gdal.CoordinateTransformation(sourceSRS, targetSRS);

    // Transform coordinates to EPSG:4326 (lat/lon)
    const transformedCoords = coordinates[0].map(([x, y]) => {
        try {
            return transform.transformPoint(x, y);
        } catch (error) {
            throw new Error(`Error transforming point (${x}, ${y}): ${error.message}`);
        }
    });

    console.log("Transformed coordinates (Lat/Lon):", transformedCoords);

    // Calculate road width using the Haversine formula (smallest one between (1,2) or (2,3))
    const width1 = haversineDistance(
        transformedCoords[0].x, transformedCoords[0].y, 
        transformedCoords[1].x, transformedCoords[1].y
    );
    
    const width2 = haversineDistance(
        transformedCoords[1].x, transformedCoords[1].y, 
        transformedCoords[2].x, transformedCoords[2].y
    );
    
    const width = Math.min(width1, width2);

    console.log("Calculated width in meters:", width);

    return { transformedCoords, width };
};

module.exports = calculateWidth;


