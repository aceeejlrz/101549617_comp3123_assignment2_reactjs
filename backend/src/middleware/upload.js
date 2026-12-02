const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { toPublicPath, removeFile } = require('../services/file.service');

fs.mkdirSync(env.upload.dir, { recursive: true });

// Name of the multipart field that carries the image.
const PICTURE_FIELD = 'profile_picture';

// Allowed image types. The stored extension comes from this map, never from the client's file name.
const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const maxSizeLabel = `${Number((env.upload.maxFileSizeBytes / (1024 * 1024)).toFixed(1))} MB`;

const pictureError = (message) =>
  ApiError.badRequest(message, [{ field: PICTURE_FIELD, location: 'body', message }]);

const INVALID_TYPE_MESSAGE = 'Invalid file type. Profile picture must be a JPEG, PNG or WebP image';

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, env.upload.dir),
  // Random, unguessable name; the original file name is never used on disk.
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${ALLOWED_IMAGE_TYPES[file.mimetype]}`),
});

const multerSingle = multer({
  storage,
  limits: {
    fileSize: env.upload.maxFileSizeBytes,
    files: 1,
    fields: 20,
    fieldSize: 10 * 1024,
    parts: 25,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES[file.mimetype]) {
      return cb(pictureError(INVALID_TYPE_MESSAGE));
    }
    return cb(null, true);
  },
}).single(PICTURE_FIELD);

// The browser-declared MIME type can be faked, so the first bytes of the file are checked too.
function matchesImageSignature(buffer, mimetype) {
  const startsWith = (bytes, offset = 0) => bytes.every((byte, i) => buffer[offset + i] === byte);

  switch (mimetype) {
    case 'image/jpeg':
      return startsWith([0xff, 0xd8, 0xff]);
    case 'image/png':
      return startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case 'image/webp':
      return startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8); // "RIFF" ... "WEBP"
    default:
      return false;
  }
}

async function readFileHeader(filePath, length = 12) {
  const handle = await fs.promises.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(length);
    await handle.read(buffer, 0, length, 0);
    return buffer;
  } finally {
    await handle.close();
  }
}

// Converts multer / multipart parser errors into 400 responses with a clear message.
function toUploadError(err) {
  if (err instanceof ApiError) return err;

  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        return pictureError(`Profile picture is too large. Maximum size is ${maxSizeLabel}`);
      case 'LIMIT_UNEXPECTED_FILE':
      case 'LIMIT_FILE_COUNT':
        return pictureError(`Upload a single image in the '${PICTURE_FIELD}' field`);
      default:
        return ApiError.badRequest('The multipart/form-data request has too many or too large fields');
    }
  }

  // File system errors (disk full, permissions, ...) are real server errors.
  if (typeof err.code === 'string' && err.code.startsWith('E')) return err;

  // Anything else comes from parsing a broken multipart body.
  return ApiError.badRequest('Malformed multipart/form-data request');
}

/**
 * Accepts an optional profile picture sent as multipart/form-data in the "profile_picture"
 * field. JSON requests pass straight through. On success `req.file.publicPath` holds the
 * path to save on the employee (e.g. /uploads/<uuid>.png).
 */
function uploadProfilePicture(req, res, next) {
  multerSingle(req, res, async (err) => {
    if (err) return next(toUploadError(err));
    if (!req.file) return next();

    try {
      const header = await readFileHeader(req.file.path);
      if (!matchesImageSignature(header, req.file.mimetype)) {
        await removeFile(req.file.path);
        req.file = undefined;
        return next(pictureError(INVALID_TYPE_MESSAGE));
      }

      req.file.publicPath = toPublicPath(req.file.filename);
      return next();
    } catch (readError) {
      return next(readError);
    }
  });
}

module.exports = { uploadProfilePicture, PICTURE_FIELD, ALLOWED_IMAGE_TYPES };
