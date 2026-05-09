import fs from 'fs';
import path from 'path';

export const storageService = {
  async saveFile(buffer: Buffer, filename: string, subfolder: string = ''): Promise<string> {
    const uploadDir = process.env.UPLOAD_DIR || './public/uploads';
    const fullDir = subfolder ? path.join(uploadDir, subfolder) : uploadDir;

    if (!fs.existsSync(fullDir)) {
      fs.mkdirSync(fullDir, { recursive: true });
    }

    const filePath = path.join(fullDir, filename);
    fs.writeFileSync(filePath, buffer);

    const urlPath = subfolder ? `/uploads/${subfolder}/${filename}` : `/uploads/${filename}`;
    return urlPath;
  },

  async deleteFile(fileUrl: string): Promise<boolean> {
    try {
      const filename = fileUrl.replace(/^\/uploads\//, '');
      const uploadDir = process.env.UPLOAD_DIR || './public/uploads';
      const filePath = path.join(uploadDir, filename);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  },

  async getFileSize(fileUrl: string): Promise<number> {
    try {
      const filename = fileUrl.replace(/^\/uploads\//, '');
      const uploadDir = process.env.UPLOAD_DIR || './public/uploads';
      const filePath = path.join(uploadDir, filename);

      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        return stats.size;
      }
      return 0;
    } catch (error) {
      console.error('Error getting file size:', error);
      return 0;
    }
  },

  async fileExists(fileUrl: string): Promise<boolean> {
    try {
      const filename = fileUrl.replace(/^\/uploads\//, '');
      const uploadDir = process.env.UPLOAD_DIR || './public/uploads';
      const filePath = path.join(uploadDir, filename);
      return fs.existsSync(filePath);
    } catch (error) {
      return false;
    }
  }
};
