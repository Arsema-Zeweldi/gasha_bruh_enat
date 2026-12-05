import { createWorker } from 'tesseract.js';

export interface OcrProgress {
  status: string;
  progress: number;
}

export interface OcrResult {
  text: string;
  languageUsed: string;
}

/**
 * Runs on-device OCR in the browser using Tesseract.js.
 * Attempts bilingual English + Amharic ('eng+amh'), falling back gracefully to 'eng'
 * if Amharic language data cannot be fetched in an offline environment.
 */
export async function runOnDeviceOcr(
  imageDataUrl: string,
  onProgress?: (info: OcrProgress) => void
): Promise<OcrResult> {
  const attemptOcr = async (langs: string): Promise<OcrResult> => {
    const worker = await createWorker(langs, 1, {
      logger: (m) => {
        if (onProgress) {
          onProgress({
            status: m.status || 'scanning',
            progress: typeof m.progress === 'number' ? Math.round(m.progress * 100) : 0,
          });
        }
      },
    });
    try {
      const { data } = await worker.recognize(imageDataUrl);
      return {
        text: (data.text || '').trim(),
        languageUsed: langs,
      };
    } finally {
      await worker.terminate();
    }
  };

  try {
    return await attemptOcr('eng+amh');
  } catch {
    try {
      return await attemptOcr('eng');
    } catch {
      return {
        text: '',
        languageUsed: 'unavailable-offline',
      };
    }
  }
}
