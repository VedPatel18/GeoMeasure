const express = require("express");
const cors = require("cors");
const uploadRoutes = require("./routes/uploadRoutes");
const metadataRoutes = require("./routes/metadataRoutes");
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/metadata", metadataRoutes);
app.use("/api", uploadRoutes);
app.use('/processed_tiffs', express.static(path.join(__dirname, 'processed_tiffs')));

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
