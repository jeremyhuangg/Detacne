import { Pool } from 'pg';
import { nanoid } from 'nanoid';
import { InvariantError } from '../../../exceptions/index.js';

class DetectionRepositories{
    constructor() {
        this.pool = new Pool();
    }

    async getAcneDetailsByNames(acneNames) {
        if(!acneNames.length) {
            return [];
        }

        // 1. Ambil info jerawat
        const acneRes = await this.pool.query(
            'SELECT id, acne, description FROM acne_classify WHERE LOWER(acne) = ANY($1)',
            [acneNames]
        );
        if (!acneRes.rows.length) return [];

        const acneIds = acneRes.rows.map((row) => row.id);

        // 2. Ambil semua causes milik jerawat-jerawat tsb
        const causesRes = await this.pool.query(
            `SELECT acr.acne_id, c.cause
            FROM acne_causes_relational acr
            JOIN acne_causes c ON c.id = acr.cause_id
            WHERE acr.acne_id = ANY($1)`,
            [acneIds]
        );

        // 3. Ambil semua solutions milik jerawat-jerawat tsb
        const solutionsRes = await this.pool.query(
            `SELECT asr.acne_id, s.name, s.description
            FROM acne_solutions_relational asr
            JOIN acne_solutions s ON s.id = asr.solution_id
            WHERE asr.acne_id = ANY($1)`,
            [acneIds]
        );

        // 4. Gabungkan di JS
        return acneRes.rows.map((row) => ({
            acne: row.acne,
            description: row.description,
            causes: causesRes.rows
                .filter((c) => c.acne_id === row.id)
                .map((c) => c.cause),
            solutions: solutionsRes.rows
                .filter((s) => s.acne_id === row.id)
                .map((s) => ({ name: s.name, description: s.description })),
        }));
    }

    async saveDetectionResult(userId, imageKey, acne) {
        const client = await this.pool.connect();

        try {
            await client.query('BEGIN');

            const resultId = nanoid(16);
            const insertResultQuery = {
                text: `
                    INSERT INTO analysis_results (id, user_id, image_key, date)
                    VALUES ($1, $2, $3, NOW())
                    RETURNING id
                `,
                values: [resultId, userId, imageKey],
            };

            const { rows } = await client.query(insertResultQuery);

            for (const item of acne) {
                const findAcneQuery = {
                    text: 'SELECT id FROM acne_classify WHERE LOWER(acne) = LOWER($1)',
                    values: [item.acneName],
                };
                const acneResult = await client.query(findAcneQuery);

                if (!acneResult.rows.length) {
                    throw new InvariantError(`Jenis jerawat "${item.acneName}" tidak ditemukan di database`);
                }

                const acneId = acneResult.rows[0].id;
                const insertDetailQuery = {
                    text: `
                        INSERT INTO analysis_details (result_id, acne_id, jumlah)
                        VALUES ($1, $2, $3)
                        ON CONFLICT (result_id, acne_id) DO NOTHING
                    `,
                    values: [resultId, acneId, item.jumlah],
                };
                await client.query(insertDetailQuery);
            }

            await client.query('COMMIT');

            return rows[0].id;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
};

export default new DetectionRepositories;