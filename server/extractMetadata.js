const gdal = require('gdal-async');
const pool = require("./db"); // Import PostgreSQL connection

async function extractMetadata(tiffPath, tiffName) {
    try {
        const dataset = gdal.open(tiffPath);
        const geotransform = dataset.geoTransform;
        const projection = dataset.srs ? dataset.srs.toWKT() : "Unknown";
        const epsgCode = dataset.srs ? dataset.srs.getAuthorityCode(null) : "Unknown";

        const metadata = {
            tiff_name: tiffName,
            origin_x: geotransform[0],
            origin_y: geotransform[3],
            pixel_width: geotransform[1],
            pixel_height: geotransform[5], // Keeping the original value
            rotation_x: geotransform[2],
            rotation_y: geotransform[4],
            projection: projection,
            epsg_code: epsgCode,
        };

        // Get image width and height
        const image_width = dataset.rasterSize.x;
        const image_height = dataset.rasterSize.y;

        // Compute extent dynamically
        let extent = [
            metadata.origin_x,  // minX
            metadata.origin_y + (metadata.pixel_height * image_height),  // minY
            metadata.origin_x + (metadata.pixel_width * image_width),  // maxX
            metadata.origin_y   // maxY
        ];

        console.log(`Original Extent (EPSG:${metadata.epsg_code}):`, extent);
        
        // If EPSG:4326, swap coordinates to [lat_min, lon_min, lat_max, lon_max]
        if (metadata.epsg_code === "4326") {
            extent = [extent[1], extent[0], extent[3], extent[2]];
            console.log("Adjusted Extent for EPSG:4326:", extent);
        }

        if (metadata.epsg_code !== "3857") {
            try {
                const proj4326 = gdal.SpatialReference.fromEPSG(4326);
                const proj3857 = gdal.SpatialReference.fromEPSG(3857);
                const transform = new gdal.CoordinateTransformation(proj4326, proj3857);
        
                // Transform minX, minY (longitude, latitude)
                const minPoint = transform.transformPoint(extent[0], extent[1]);
        
                // Transform maxX, maxY (longitude, latitude)
                const maxPoint = transform.transformPoint(extent[2], extent[3]);
        
                extent = [minPoint.x, minPoint.y, maxPoint.x, maxPoint.y];
                console.log("Converted Extent (EPSG:3857):", extent);
            } catch (error) {
                console.error("Error transforming extent:", error);
            }
        }

        // Store metadata in PostgreSQL
        const result = await pool.query('SELECT 1 FROM metadata WHERE tiff_name = $1', [metadata.tiff_name]);

        if (result.rowCount === 0) {
            await pool.query(
                `INSERT INTO metadata (tiff_name, origin_x, origin_y, pixel_width, pixel_height, projection, epsg_code, rotation_x, rotation_y, extent) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
                [
                    metadata.tiff_name,
                    metadata.origin_x,
                    metadata.origin_y,
                    metadata.pixel_width,
                    metadata.pixel_height,
                    metadata.projection,
                    metadata.epsg_code,
                    metadata.rotation_x,
                    metadata.rotation_y,
                    JSON.stringify(extent) // Storing extent as JSON
                ]
            );
            return metadata;
        } else {
            console.log('Metadata for Uploaded Tiff already exists.');
            console.log(metadata.epsg_code);
            await pool.query(
                `INSERT INTO metadata (tiff_name, origin_x, origin_y, pixel_width, pixel_height, projection, epsg_code, rotation_x, rotation_y, extent) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                 ON CONFLICT (tiff_name) 
                 DO UPDATE SET 
                    origin_x = EXCLUDED.origin_x,
                    origin_y = EXCLUDED.origin_y,
                    pixel_width = EXCLUDED.pixel_width,
                    pixel_height = EXCLUDED.pixel_height,
                    projection = EXCLUDED.projection,
                    epsg_code = EXCLUDED.epsg_code,
                    rotation_x = EXCLUDED.rotation_x,
                    rotation_y = EXCLUDED.rotation_y,
                    extent = EXCLUDED.extent`,
                [
                    metadata.tiff_name,
                    metadata.origin_x,
                    metadata.origin_y,
                    metadata.pixel_width,
                    metadata.pixel_height,
                    metadata.projection,
                    metadata.epsg_code,
                    metadata.rotation_x,
                    metadata.rotation_y,
                    JSON.stringify(extent)
                ]
            );
        }
    } catch (error) {
        console.error("Error extracting metadata:", error);
        return { error: "Failed to process TIFF file" };
    }
}

module.exports = extractMetadata;










