// const { exec } = require("child_process");
// const path = require("path");

// const convertTiffToPng = (inputPath, outputDir) => {
//     return new Promise((resolve, reject) => {
//         const fileName = path.parse(inputPath).name;
//         const outputFilePath = path.join(outputDir, `${fileName}.png`);
        
//         const command = `gdal_translate -of PNG --config GDAL_NUM_THREADS ALL_CPUS "${inputPath}" "${outputFilePath}"`;
//         exec(command, (error, stdout, stderr) => {
//             if (error) {
//                 console.error("Error during conversion:", error);
//                 return reject(error);
//             }
//             if (stderr) console.error(`GDAL Warning: ${stderr}`);
//             resolve(outputFilePath);
//         });
//     });
// };

// module.exports = convertTiffToPng ;
