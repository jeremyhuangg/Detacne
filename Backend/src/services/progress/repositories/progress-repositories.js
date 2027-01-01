import { Pool } from 'pg';

class ProgressRepositories {
    constructor() {
        this.pool = new Pool();
    }

    async getProgress(owner) {
        // 1. Ambil semua progress milik user (terbaru di atas)
        const resultsRes = await this.pool.query(
            `SELECT id, image_key, date
            FROM analysis_results
            WHERE user_id = $1
            ORDER BY date DESC`,
            [owner]
        );
        if (!resultsRes.rows.length) return [];

        const resultIds = resultsRes.rows.map((row) => row.id);

        // 2. Ambil ringkasan jenis jerawat & jumlahnya
        const detailsRes = await this.pool.query(
            `SELECT ad.result_id, ac.acne, ad.jumlah
            FROM analysis_details ad
            JOIN acne_classify ac ON ac.id = ad.acne_id
            WHERE ad.result_id = ANY($1)`,
            [resultIds]
        );

        // 3. Gabungkan di JS (yang 0 jerawat tetap aman jadi result: [])
        return resultsRes.rows.map((row) => {
            const result = detailsRes.rows
                .filter((d) => d.result_id === row.id)
                .map((d) => ({
                    acneName: d.acne,
                    jumlah: d.jumlah,
                }));

            const totalAcne = result.reduce((sum, item) => sum + item.jumlah, 0);

            return {
                id: row.id,
                imageKey: row.image_key,
                date: row.date,
                totalAcne,
                result,
            };
        });
    }

    async getProgressById(id) {
        // 1. Ambil header progress
        const resultRes = await this.pool.query(
            `SELECT id, image_key, date
            FROM analysis_results
            WHERE id = $1`,
            [id]
        );
        if (!resultRes.rows.length) return null;

        const header = resultRes.rows[0];

        // 2. Ambil detail jenis jerawat & jumlahnya
        const detailsRes = await this.pool.query(
            `SELECT ac.id, ac.acne, ac.description, ad.jumlah
            FROM analysis_details ad
            JOIN acne_classify ac ON ac.id = ad.acne_id
            WHERE ad.result_id = $1`,
            [id]
        );

        // Jika 0 jerawat, tidak perlu query causes & solutions
        if (!detailsRes.rows.length) {
            return {
                id: header.id,
                imageKey: header.image_key,
                date: header.date,
                totalAcne: 0,
                result: [],
            };
        }

        const acneIds = detailsRes.rows.map((row) => row.id);

        // 3. Ambil causes
        const causesRes = await this.pool.query(
            `SELECT acr.acne_id, c.cause
            FROM acne_causes_relational acr
            JOIN acne_causes c ON c.id = acr.cause_id
            WHERE acr.acne_id = ANY($1)`,
            [acneIds]
        );

        // 4. Ambil solutions
        const solutionsRes = await this.pool.query(
            `SELECT asr.acne_id, s.name, s.description
            FROM acne_solutions_relational asr
            JOIN acne_solutions s ON s.id = asr.solution_id
            WHERE asr.acne_id = ANY($1)`,
            [acneIds]
        );

        // 5. Gabungkan di JS (format sama dengan POST /detections)
        const result = detailsRes.rows.map((row) => ({
            acneName: row.acne,
            jumlah: row.jumlah,
            description: row.description,
            causes: causesRes.rows
                .filter((c) => c.acne_id === row.id)
                .map((c) => c.cause),
            solutions: solutionsRes.rows
                .filter((s) => s.acne_id === row.id)
                .map((s) => ({ name: s.name, description: s.description })),
        }));

        const totalAcne = result.reduce((sum, item) => sum + item.jumlah, 0);

        return {
            id: header.id,
            imageKey: header.image_key,
            date: header.date,
            totalAcne,
            result,
        };
    }

    async verifyProgressAccess(id, owner) {
        const query = {
            text: 'SELECT user_id FROM analysis_results WHERE id = $1',
            values: [id],
        };

        const result = await this.pool.query(query);

        if (!result.rows.length) {
            return true;
        }

        const progress = result.rows[0];

        if (progress.user_id !== owner) {
            return null;
        }

        return progress;
    }

    async deleteProgressById(id) {
        const query = {
            text: 'DELETE FROM analysis_results WHERE id = $1 RETURNING id',
            values: [id],
        };

        const result = await this.pool.query(query);
        return result.rows[0];
    }
};

export default new ProgressRepositories;