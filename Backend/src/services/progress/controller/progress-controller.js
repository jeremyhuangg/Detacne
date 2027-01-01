import response from '../../../utils/response.js';
import progressRepositories from '../repositories/progress-repositories.js';
import { AuthorizationError, NotFoundError } from '../../../exceptions/index.js';

class ProgressController {
    async getProgress(req, res, next) {
        const { id: owner } = req.user;
        const progress = await progressRepositories.getProgress(owner);
        return response(res, 200, 'Progress sukses ditampilkan', progress);
    }

    async getProgressById(req, res, next) {
        const { id } = req.params;
        const { id: owner } = req.user;

        const isOwner = await progressRepositories.verifyProgressAccess(id, owner);

        if(!isOwner) {
            return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
        }

        const progress = await progressRepositories.getProgressById(id);
        if(!progress) {
            return next(new NotFoundError('Progress tidak ditemukan'));
        }
        return response(res, 200, 'Progress sukses ditampilkan', progress);
    }

    async deleteProgressById(req, res, next) {
        const { id } = req.params;
        const { id: owner } = req.user;

        const isOwner = await progressRepositories.verifyProgressAccess(id, owner);

        if(!isOwner) {
            return next(new AuthorizationError('Anda tidak berhak mengakses resource ini'));
        }

        const deleted = await progressRepositories.deleteProgressById(id);
        if(!deleted) {
            return next(new NotFoundError('Progress tidak ditemukan'));
        }
        return response(res, 200, 'Progress berhasil dihapus', null);
    }
}

export default new ProgressController;