import { randomUUID } from 'node:crypto';
import multer from 'multer';
import { fail } from '../validate.js';
import { config } from '../config.js';

const suffixes = Object.freeze({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' });

const storePhoto = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_request, file, callback) => callback(null, [randomUUID(), suffixes[file.mimetype]].join('.')),
  }),
  limits: { fileSize: config.maxPhotoMb * 1024 ** 2 },
  fileFilter(_request, file, callback) {
    try {
      if (!Object.hasOwn(suffixes, file.mimetype)) fail('Выберите изображение JPEG, PNG или WebP');
      callback(null, true);
    } catch (error) {
      callback(error);
    }
  },
});

export const uploadRoomPhoto = storePhoto.single('photo');
