const { PDFParse } = require('pdf-parse');
console.log('PDFParse:', PDFParse);
try {
    const pdf = new PDFParse();
    console.log('PDF instance:', pdf);
} catch (e) {
    console.log('PDF instantiation failed:', e.message);
}

const pdfParse = require('pdf-parse');
console.log('Type of require("pdf-parse"):', typeof pdfParse);
console.log('Keys of require("pdf-parse"):', Object.keys(pdfParse));
