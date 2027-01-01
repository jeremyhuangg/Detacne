import detectionRepositories from '../repositories/detection-repositories.js';
import response from '../../../utils/response.js';
import { InvariantError } from '../../../exceptions/index.js';

class DetectionController{
    async detect (req, res, next) {
        if(!req.file) {
            return next(new InvariantError('Foto wajib diunggah'));
        }

        try {
            const form = new FormData();
            form.append('photo', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname);

            const mlResponse = await fetch(`${process.env.FASTAPI_URL}/scan`, {
                method: 'POST',
                body: form,
            });

            if(!mlResponse.ok) {
                const errText = await mlResponse.text();
                return next(new InvariantError(`Gagal memproses deteksi: ${errText}`));
            }

            const mlResult = await mlResponse.json();
            const details = await detectionRepositories.getAcneDetailsByNames(mlResult.acne.map((item) => item.acneName.toLowerCase()));
            const detailMap = new Map(details.map((d) => [d.acne.toLowerCase(), d]));

            const result = mlResult.acne.map((item) => {
                const info = detailMap.get(item.acneName.toLowerCase());
                return {
                    acneName: info?.acne ?? item.acneName,
                    jumlah: item.jumlah,
                    description: info?.description ?? null,
                    causes: info?.causes ?? [],
                    solutions: info?.solutions ?? [],
                };
            });

            const totalAcne = result.reduce((sum, item) => sum + item.jumlah, 0);
            return response(res, 200, 'Deteksi berhasil', {
                imageKey: mlResult.imageKey,
                result,
                totalAcne,
            });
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