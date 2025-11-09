
import { NextRequest, NextResponse } from 'next/server';
import pdf from 'pdf-parse';
import { fromBuffer } from 'pdf2pic';
import fs from 'fs/promises';
import path from 'path';
import { extractTextFromImage } from '@/ai/flows/extract-text-from-image-flow';
import os from 'os';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    
    // Attempt to parse text directly first
    let data = await pdf(fileBuffer);

    // If text is minimal (likely a scanned PDF), use OCR
    if (data.text.trim().length < 100) {
      console.log("Minimal text extracted. Attempting OCR fallback for scanned PDF.");
      
      const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdf-'));
      
      const options = {
        density: 300,
        saveFilename: 'page',
        savePath: tempDir,
        format: 'png',
        width: 1200,
        height: 1600,
      };

      try {
        const convert = fromBuffer(fileBuffer, options);
        const pageImages = await convert.bulk(-1, { responseType: 'base64' });

        if (!Array.isArray(pageImages) || pageImages.length === 0) {
            throw new Error("Failed to convert PDF pages to images.");
        }

        let ocrText = '';
        for (const [index, page] of pageImages.entries()) {
          console.log(`Performing OCR on page ${index + 1}...`);
          const imageDataUri = `data:image/png;base64,${page.base64}`;
          try {
            const ocrResult = await extractTextFromImage({ imageDataUri });
            ocrText += ocrResult.text + '\n\n';
          } catch (ocrError) {
             console.error(`OCR failed for page ${index + 1}:`, ocrError);
             // Skip page on OCR error but continue processing others
          }
        }
        
        data.text = ocrText;

      } finally {
        // Cleanup the temporary directory
        await fs.rm(tempDir, { recursive: true, force: true });
        console.log("Cleaned up temporary directory:", tempDir);
      }
    }

    if (data.text.trim().length === 0) {
        return NextResponse.json({ error: 'Could not extract any text from the PDF. The file might be empty, corrupted, or an unsupported scanned format.' }, { status: 500 });
    }

    return NextResponse.json({ text: data.text });
  } catch (error) {
    console.error('PDF processing error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json({ error: `Failed to process PDF file. ${errorMessage}` }, { status: 500 });
  }
}
