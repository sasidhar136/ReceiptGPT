import sharp from 'sharp';

/**
 * Preprocesses receipt image to maximize OCR text recognition readability.
 */
export async function preprocessImage(imageBuffer: Buffer): Promise<Buffer> {
  try {
    return await sharp(imageBuffer)
      .resize({ width: 2000, fit: 'inside', withoutEnlargement: true })
      .grayscale()
      .normalize() // Optimizes brightness/contrast range
      .toBuffer();
  } catch (error) {
    console.error('Sharp preprocessor utility encountered an error, using original buffer:', error);
    return imageBuffer;
  }
}
