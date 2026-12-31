import multer from 'multer';
import { InvariantError } from '../exceptions/index.js';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 15 * 1024 * 1024,
        files: 1,
    },
    fileFilter: (req, file, callback) => {
        const allowedTypes = ['image/jpeg', 'image/png'];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(new InvariantError('Format foto harus JPG atau PNG'));
        }

        callback(null, true);
    },
});

export default upload;