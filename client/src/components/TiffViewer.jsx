import { useState, useEffect } from "react";
import axios from "axios";
import "ol/ol.css";
import Map from "ol/Map";
import View from "ol/View";
import { Tile as TileLayer, Image as ImageLayer } from "ol/layer";
import { OSM } from "ol/source";
import ImageStatic from "ol/source/ImageStatic";
import { Draw, Modify, Snap } from "ol/interaction";
import { Vector as VectorLayer } from "ol/layer";
import { Vector as VectorSource } from "ol/source";

const TiffViewer = () => {
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [map, setMap] = useState(null);
  const [vectorLayer, setVectorLayer] = useState(null);
  const [tiffName, setTiffName] = useState("");
  const [polygonWidth, setPolygonWidth] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select a file");
    const formData = new FormData();
    formData.append("file", file);
    try {
      console.log("Uploading file...");
      const response = await axios.post("http://localhost:5000/api/upload", formData);
      if (response.data.filePath) {
        const convertedFilePath = `http://localhost:5000${response.data.filePath}`;
        setImageUrl(convertedFilePath);
        setTiffName(file.name);
        console.log("Image URL set:", convertedFilePath, "Tiff Name:", file.name);
      }
    } catch (error) {
      console.error("Error uploading file:", error);
    }
  };

  useEffect(() => {
    if (imageUrl && tiffName) {
      console.log("Fetching extent for:", tiffName);

      axios.get(`http://localhost:5000/api/metadata/extent/${tiffName}`)
        .then((response) => {
          if (!response.data || !response.data.extent) {
            console.error("Error: Extent data is missing in API response.");
            return;
          }

          const extent = response.data.extent;
          console.log("Fetched extent:", extent);

          const imageLayer = new ImageLayer({
            source: new ImageStatic({
              url: imageUrl,
              imageExtent: extent,
            }),
          });

          const vectorSource = new VectorSource();
          const vectorLayerInstance = new VectorLayer({ source: vectorSource });

          const newMap = new Map({
            target: "map",
            layers: [
              new TileLayer({ source: new OSM() }),
              imageLayer,
              vectorLayerInstance,
            ],
            view: new View({
              center: [(extent[0] + extent[2]) / 2, (extent[1] + extent[3]) / 2],
              zoom: 2,
              extent,
            }),
          });

          console.log("Map initialized successfully");

          const draw = new Draw({ source: vectorSource, type: "Polygon" });

          draw.on("drawstart", () => console.log("Started drawing polygon..."));

          draw.on("drawend", async (event) => {
            console.log("Polygon drawing completed.");
            const geometry = event.feature.getGeometry();
            if (!geometry) {
              console.error("Error: No geometry detected.");
              return;
            }
            const coordinates = geometry.getCoordinates();
            console.log("Captured polygon coordinates:", coordinates);

            try {
              console.log("Sending coordinates to backend:", { coordinates, tiffName });
              const response = await axios.post("http://localhost:5000/api/calculate-width", { coordinates, tiffName });
              if (response.data && response.data.width) {
                setPolygonWidth(response.data.width);
                console.log("Polygon Width:", response.data.width);
              }
            } catch (error) {
              console.error("Error sending coordinates:", error);
            }
          });

          newMap.addInteraction(draw);
          newMap.addInteraction(new Modify({ source: vectorSource }));
          newMap.addInteraction(new Snap({ source: vectorSource }));

          setMap(newMap);
          setVectorLayer(vectorLayerInstance);
        })
        .catch((error) => {
          console.error("Error fetching extent:", error);
          if (error.response) console.error("API Response Error:", error.response.data);
        });
    }
  }, [imageUrl, tiffName]);

  return (
    <div style={{ marginLeft: "20px", marginTop: "20px" }}>
      <h2 style={{ textAlign: "left" }}>TIFF Viewer</h2>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "10px" }}>
          <input type="file" accept=".tif,.tiff" onChange={handleFileChange} />
          <button onClick={handleUpload}>Upload</button>
        </div>
        {polygonWidth !== null && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <label style={{ marginBottom: "5px" }}>Polygon Width:</label>
            <input type="text" value={polygonWidth} readOnly style={{ width: "150px" }} />
          </div>
        )}
      </div>
      <div id="map" style={{ width: "1400px", height: "800px", marginTop: "10px", border: "1px solid #ccc" }}></div>
    </div>
  );
  
};

export default TiffViewer;
