import { Pool } from 'pg';

class ProgressRepositories {
    constructor() {
        this.pool = new Pool();
    }

    async getProgress(owner) {
        const query = {
            text: 'SELECT * FROM analysis_result WHERE user_id = $1',
            values: [owner],
        };

        const result = await this.pool.query(query);
        return result.rows;
    }

    async getProgressById(id) {
        const query = {
            text: 'SELECT * FROM analysis_result WHERE id = $1',
            values: [id],
        };

        const result = await this.pool.query(query);
        return result.rows;
    }

    async verifyProgressAccess(id, owner) {
        const query = {
            text: 'SELECT * FROM analysis_results WHERE id = $1',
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

        return result.rows[0];
    }
};

export default new ProgressRepositories;