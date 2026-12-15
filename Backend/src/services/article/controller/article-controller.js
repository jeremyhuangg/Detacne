import articleRepositories from '../repositories/article-repositories.js';
import response from '../../../utils/response.js';
import { NotFoundError, InvariantError } from '../../../exceptions/index.js';

class ArticleController {
    async getArticle(req, res, next) {
        const article = await articleRepositories.getArticle();
        return response(res, 200, 'Artikel berhasil ditampilkan', article);
    }

    async getArticleById(req, res, next) {
        const { id } = req.params;

        const article = await articleRepositories.getArticleById(id);

        if(!article) {
            return next(new NotFoundError('Artikel tidak ditemukan'));
        }
        return response(res, 200, 'Artikel berhasil ditampilkan', article);
    }
    
    async createArticle(req, res, next) {
        const { judul, kategori, ringkasan, isi, foto, statusTerbit, statusTop } = req.validated;

        const article = await articleRepositories.createArticle({
            judul,
            kategori,
            ringkasan,
            isi,
            foto,
            statusTerbit,
            statusTop,
        });

        if(!article) {
            return next(new InvariantError('Artikel gagal ditambahkan'));
        }

        return response(res, 201, 'Artikel berhasil ditambahkan', article);
    }

    async editArticleById(req, res, next) {
        const { id } = req.params;
        const { judul, kategori, ringkasan, isi, foto, statusTerbit, statusTop } = req.validated;

        const article = await articleRepositories.editArticleById({
            id,
            judul,
            kategori,
            ringkasan,
            isi,
            foto,
            statusTerbit,
            statusTop,
        });

        if(!article) {
            return next(new NotFoundError('Artikel tidak ditemukan'));
        }

        return response(res, 200, 'Artikel berhasil diperbarui', article);
    }

    async deleteArticleById(req, res, next) {
        const { id } = req.params;

        const deletedArticle = await articleRepositories.deleteArticleById(id);
        if(!deletedArticle) {
            return next(new NotFoundError('Artikel tidak ditemukan'));
        }
        
        return response(res, 200, 'Artikel berhasil dihapus', null);
    }
}

export default new ArticleController();