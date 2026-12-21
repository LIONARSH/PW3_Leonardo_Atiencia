import * as fs from 'fs';
import { extname, join } from 'path';
import {
  FileTypeValidator,
  MaxFileSizeValidator,
  NotFoundException,
  ParseFilePipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Response } from 'express';

export const FILES_DIR = './files';

export function ensureFilesDir(): void {
  if (!fs.existsSync(FILES_DIR)) {
    fs.mkdirSync(FILES_DIR, { recursive: true });
  }
}

export function createImageUploadInterceptor(fieldName = 'imagen') {
  ensureFilesDir();
  return FileInterceptor(fieldName, {
    storage: diskStorage({
      destination: FILES_DIR,
      filename: (_req, file, callback) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 9)}`;
        const ext = extname(file.originalname);
        const baseName = file.originalname
          .replace(ext, '')
          .replace(/[^a-zA-Z0-9_-]/g, '_');
        const filename = `${baseName}-${uniqueSuffix}${ext}`;
        callback(null, filename);
      },
    }),
  });
}

export function createImageValidationPipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [
      new FileTypeValidator({ fileType: '.(png|jpeg|jpg)' }),
      new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 4 }),
    ],
  });
}

export function sendUploadedImage(imagen: string, res: Response) {
  const safeName = imagen.replace(/[\\/]/g, '');
  const fullPath = join(FILES_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    throw new NotFoundException(`Imagen '${safeName}' no encontrada`);
  }
  return res.sendFile(safeName, { root: 'files' });
}
