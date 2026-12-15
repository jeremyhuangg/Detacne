import { Pool } from 'pg';
import { nanoid } from 'nanoid';

class ArticleRepositories {
    constructor(){
        this.pool = new Pool();
    }

    async getArticle() {
        const query = 'SELECT articles.* FROM articles';

        const result = await this.pool.query(query);
        return result.rows;
    }

    async getArticleById(id) {
        const query = {
            text: 'SELECT articles.* FROM articles WHERE id = $1',
            values: [id],
        };

        const result = await this.pool.query(query);
        return result.rows[0];
    }

    async createArticle({
        judul,
        kategori,
        ringkasan,
        isi,
        foto,
        statusTerbit,
        statusTop
    }) {
        const id = nanoid(16);
        const query = {
            text: `INSERT INTO
            articles(id, judul, kategori, ringkasan, isi, foto, status_terbit, status_top)
            VALUES($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            values: [id, judul, kategori, ringkasan, isi, foto, statusTerbit, statusTop],
        };

        const result = await this.pool.query(query);
        return result.rows[0];
    }

    async editArticleById({
        id,
        judul,
        kategori,
        ringkasan,
        isi,
        foto,
        statusTerbit,
        statusTop}
    ) {
        const query = {
            text: `UPDATE articles
            SET judul = $1, kategori = $2, ringkasan = $3, isi = $4, foto = $5, status_terbit = $6, status_top = $7
            WHERE id = $8
            RETURNING id`,
            values: [judul, kategori, ringkasan, isi, foto, statusTerbit, statusTop, id],
        };

        const result = await this.pool.query(query);
        return result.rows[0];
    }

    async deleteArticleById(id) {
        const query = {
            text: 'DELETE FROM articles WHERE id = $1 RETURNING id',
            values: [id],
        };

        const result = await this.pool.query(query);
        return result.rows[0];
    }
}

export default new ArticleRepositories();