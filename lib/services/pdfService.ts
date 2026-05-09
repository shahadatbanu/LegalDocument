import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

export const pdfService = {
  async generateDocumentPDF(content: string, title: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(16).text(title, { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(content);
      doc.end();
    });
  },

  async savePDF(buffer: Buffer, filename: string): Promise<string> {
    const uploadDir = process.env.UPLOAD_DIR || './public/uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, buffer);
    return `/uploads/${filename}`;
  },

  async generateSignaturePDF(documentContent: string, signatures: any[], title: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(16).text(title, { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(documentContent);
      doc.moveDown(2);

      doc.fontSize(11).text('Signatures:', { underline: true });
      signatures.forEach((sig: any, idx: number) => {
        doc.moveDown(0.5);
        doc.text(`${idx + 1}. ${sig.signerName} - ${sig.status}`);
        if (sig.signedAt) {
          doc.fontSize(10).text(`Signed on: ${new Date(sig.signedAt).toLocaleDateString()}`);
        }
      });

      doc.end();
    });
  }
};
