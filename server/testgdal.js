const gdal = require('gdal-async');

// Define source and target spatial references
const proj4326 = gdal.SpatialReference.fromEPSG(4326); // WGS 84
const proj3857 = gdal.SpatialReference.fromEPSG(3857); // Web Mercator

// Create transformation objects
const to3857 = new gdal.CoordinateTransformation(proj4326, proj3857);
const to4326 = new gdal.CoordinateTransformation(proj3857, proj4326);

// Test coordinate in EPSG:4326 (Longitude, Latitude)
// const testCoord4326 = [27.74646212572466,79.81941580294104];
// const transformed3857 = to3857.transformPoint(testCoord4326[0], testCoord4326[1]);

// console.log("Original (EPSG:4326):", testCoord4326);
// console.log("Transformed to EPSG:3857:", transformed3857);

// Reverse transformation to check accuracy
const testCoord3857 = [8595898.545033688, 3327396.9105877527];
const reversed4326 = to4326.transformPoint(testCoord3857[0], testCoord3857[1]);
console.log("Reversed back to EPSG:4326:", reversed4326);
