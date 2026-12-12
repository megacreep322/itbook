// ═══════════════════════════════════════════════════════════════════
// TODO(день 2): НАСТРОЙ MULTER ДЛЯ ЗАГРУЗКИ ФОТО КОМНАТ
// Сейчас заглушка: multipart-тело не разбирается, req.file = undefined,
// поэтому тесты "фото" в stage1 красные.
//
// Шаги:
//   1. import multer from 'multer';
//      import { randomUUID } from 'node:crypto';
//      import path from 'node:path';
//      import { config } from '../config.js';
//      import { AppError } from '../errors.js';
//   2. storage = multer.diskStorage({
//        destination: (req, file, cb) => cb(null, config.uploadDir),
//        filename: имя генерируем САМИ (клиентскому не доверяем!):
//          randomUUID() + расширение из file.mimetype по карте:
//          { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }
//      });
//   3. fileFilter: если mimetype не в карте ->
//        cb(new AppError(400, 'VALIDATION', 'Недопустимый тип файла'));
//      иначе cb(null, true).
//   4. limits: { fileSize: config.maxPhotoMb * 1024 * 1024 }.
//   5. const upload = multer({ storage, fileFilter, limits });
//      export const uploadRoomPhoto = upload.single('photo');
// Лимит размера multer бросает MulterError - errorHandler уже умеет
// превращать его в 400 (смотри errors.js).
// ═══════════════════════════════════════════════════════════════════
export const uploadRoomPhoto = (req, res, next) => {
  next(); // <- заглушка: ничего не парсим (день 2)
};