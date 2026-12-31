import detectionRepositories from '../repositories/detection-repositories.js';
import response from '../../../utils/response.js';
import { InvariantError } from '../../../exceptions/index.js';

class DetectionController{
    async detect (req, res, next) {
        const { imageKey } = req.validated;

        try {
            const mlResponse = await fetch(`${process.env.FASTAPI_URL}/scan`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageKey }),
            });

            if(!mlResponse.ok) {
                const errText = await mlResponse.text();
                return next(new InvariantError(`Gagal memproses deteksi: ${errText}`));
            }

            const result = await mlResponse.json();
            return response(res, 200, 'Deteksi berhasil', result);
        } catch (error) {
            return next(error);
        }
    }

    async save (req, res, next) {
        const { id: userId } = req.user;
        const { imageKey, acne } = req.validated;

        const result = await detectionRepositories.saveDetectionResult(userId, imageKey, acne);

        if(!result) {
            return next(new InvariantError('Hasil deteksi gagal disimpan'));
        }

        response(res, 201, 'Hasil deteksi berhasil disimpan');
    }
};

export default new DetectionController;