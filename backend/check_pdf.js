const { PDFParse } = require('pdf-parse');
const fs = require('fs');

async function test() {
  const pdf = new PDFParse();
  console.log('PDFParse methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(pdf)));
  
  const dataBuffer = fs.readFileSync('../test_resume.pdf');
  const result = await pdf.loadPDF(dataBuffer);
  console.log('Result type:', typeof result);
  console.log('Result keys:', Object.keys(result));
  
  // Try to get text
  if (result.text) console.log('Text:', result.text.substring(0, 200));
  if (result.getText) console.log('getText:', (await result.getText()).substring(0, 200));
  
  const pages = result.getPages ? result.getPages() : null;
  if (pages) {
    console.log('Pages:', pages.length);
    for (const page of pages) {
      const text = page.getText ? page.getText() : page.text;
      console.log('Page text:', String(text).substring(0, 200));
    }
  }
}

test().catch(e => console.error('Error:', e.message));
