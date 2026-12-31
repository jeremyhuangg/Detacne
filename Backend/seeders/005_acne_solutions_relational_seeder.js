import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool();

const solutionDefinitions = [
    {
        code: 'S01',
        name: 'Benzoyl Peroxide',
        keyword: 'berperan dalam perkembangan jerawat meradang',
    },
    {
        code: 'S02',
        name: 'Adapalene',
        keyword: 'mempercepat pergantian sel kulit',
    },
    {
        code: 'S03',
        name: 'Salicylic Acid',
        keyword: 'memiliki sifat komedolitik',
    },
    {
        code: 'S04',
        name: 'Azelaic Acid',
        keyword: 'memiliki sifat anti-inflamasi',
    },
    {
        code: 'S05',
        name: 'Isotretinoin Oral',
        keyword: 'mengurangi produksi sebum',
    },
    {
        code: 'S06',
        name: 'Benzoyl Peroxide',
        keyword: 'terapi pendamping sesuai evaluasi dokter',
    },
    {
        code: 'S07',
        name: 'Adapalene',
        keyword: 'menormalisasi pergantian sel kulit',
    },
    {
        code: 'S08',
        name: 'Facial Cleanser',
        keyword: 'mengangkat kotoran, minyak berlebih',
    },
    {
        code: 'S09',
        name: 'Moisturizer',
        keyword: 'menjaga kelembapan kulit',
    },
    {
        code: 'S10',
        name: 'Sunscreen',
        keyword: 'paparan sinar ultraviolet',
    },
];

async function seed() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // acne id
        const acne = await client.query(
            'SELECT id, acne FROM acne_classify'
        );

        const acneId = {};

        for (const row of acne.rows) {
            acneId[row.acne] = row.id;
        }

        // solution id
        const solutions = await client.query(
            'SELECT id, name, description FROM acne_solutions'
        );

        const solutionId = {};

        for (const item of solutionDefinitions) {
            const found = solutions.rows.find(
                row => row.name === item.name &&
                       row.description.includes(item.keyword)
            );

            if (!found) {
                throw new Error(`Solution ${item.code} not found`);
            }

            solutionId[item.code] = found.id;
        }

        // Define acne and solution relationships
        const acneSolutionsRelational = [
            // Pustule
            { acne_id: acneId.Pustule, solution_id: solutionId.S01 },
            { acne_id: acneId.Pustule, solution_id: solutionId.S02 },
            { acne_id: acneId.Pustule, solution_id: solutionId.S08 },
            { acne_id: acneId.Pustule, solution_id: solutionId.S09 },
            { acne_id: acneId.Pustule, solution_id: solutionId.S10 },

            // Papula
            { acne_id: acneId.Papula, solution_id: solutionId.S01 },
            { acne_id: acneId.Papula, solution_id: solutionId.S02 },
            { acne_id: acneId.Papula, solution_id: solutionId.S08 },
            { acne_id: acneId.Papula, solution_id: solutionId.S09 },
            { acne_id: acneId.Papula, solution_id: solutionId.S10 },

            // Blackhead
            { acne_id: acneId.Blackhead, solution_id: solutionId.S02 },
            { acne_id: acneId.Blackhead, solution_id: solutionId.S03 },
            { acne_id: acneId.Blackhead, solution_id: solutionId.S04 },
            { acne_id: acneId.Blackhead, solution_id: solutionId.S08 },
            { acne_id: acneId.Blackhead, solution_id: solutionId.S09 },
            { acne_id: acneId.Blackhead, solution_id: solutionId.S10 },

            // Whitehead
            { acne_id: acneId.Whitehead, solution_id: solutionId.S02 },
            { acne_id: acneId.Whitehead, solution_id: solutionId.S03 },
            { acne_id: acneId.Whitehead, solution_id: solutionId.S04 },
            { acne_id: acneId.Whitehead, solution_id: solutionId.S08 },
            { acne_id: acneId.Whitehead, solution_id: solutionId.S09 },
            { acne_id: acneId.Whitehead, solution_id: solutionId.S10 },

            // Cyst
            { acne_id: acneId.Cyst, solution_id: solutionId.S05 },
            { acne_id: acneId.Cyst, solution_id: solutionId.S06 },
            { acne_id: acneId.Cyst, solution_id: solutionId.S07 },
            { acne_id: acneId.Cyst, solution_id: solutionId.S08 },
            { acne_id: acneId.Cyst, solution_id: solutionId.S09 },
            { acne_id: acneId.Cyst, solution_id: solutionId.S10 },
        ];

        // Insert relational data
        for (const data of acneSolutionsRelational) {
            await client.query(
                `INSERT INTO acne_solutions_relational(acne_id, solution_id) VALUES($1, $2)`,
                [data.acne_id, data.solution_id]
            );
        }

        await client.query('COMMIT');

        console.log('Acne solutions relational seeding completed.');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Acne solutions relational seeding failed:', error);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

seed();