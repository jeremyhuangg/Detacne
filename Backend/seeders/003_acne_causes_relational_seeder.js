import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool();

const causeDefinitions = [
    {
        code: 'C01',
        description: 'Pori-pori tersumbat minyak berlebih dan sel kulit mati',
    },
    {
        code: 'C02',
        description: 'Perubahan hormon (pubertas, haid, stres) dan faktor keturunan',
    },
    {
        code: 'C03',
        description: 'Lubang pori terbuka sehingga minyak terkena udara dan berubah gelap',
    },
    {
        code: 'C04',
        description: 'Lubang pori tertutup kulit tipis sehingga sumbatan terperangkap',
    },
    {
        code: 'C05',
        description: 'Skincare/makeup berat, gesekan masker atau helm, dan sering menyentuh wajah',
    },
    {
        code: 'C06',
        description: 'Pertumbuhan bakteri dan peradangan pada pori yang tersumbat',
    },
    {
        code: 'C07',
        description: 'Pertumbuhan bakteri dan reaksi radang di pori hingga terbentuk nanah',
    },
    {
        code: 'C08',
        description: 'Kebiasaan memencet atau menggaruk jerawat sehingga radang makin parah',
    },
    {
        code: 'C09',
        description: 'Sumbatan pori pecah parah di lapisan kulit dalam dan memicu radang besar',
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

        // cause id
        const causes = await client.query(
            'SELECT id, cause FROM acne_causes'
        );

        const causeId = {};

        for (const item of causeDefinitions) {
            const found = causes.rows.find(
                row => row.cause === item.description
            );

            if (!found) {
                throw new Error(`Cause ${item.code} not found`);
            }

            causeId[item.code] = found.id;
        }

        const acneCausesRelational = [
            // Pustule
            { acne_id: acneId.Pustule, cause_id: causeId.C01 },
            { acne_id: acneId.Pustule, cause_id: causeId.C02 },
            { acne_id: acneId.Pustule, cause_id: causeId.C05 },
            { acne_id: acneId.Pustule, cause_id: causeId.C07 },
            { acne_id: acneId.Pustule, cause_id: causeId.C08 },

            // Papula
            { acne_id: acneId.Papula, cause_id: causeId.C01 },
            { acne_id: acneId.Papula, cause_id: causeId.C02 },
            { acne_id: acneId.Papula, cause_id: causeId.C05 },
            { acne_id: acneId.Papula, cause_id: causeId.C06 },
            { acne_id: acneId.Papula, cause_id: causeId.C08 },

            // Blackhead
            { acne_id: acneId.Blackhead, cause_id: causeId.C01 },
            { acne_id: acneId.Blackhead, cause_id: causeId.C02 },
            { acne_id: acneId.Blackhead, cause_id: causeId.C03 },
            { acne_id: acneId.Blackhead, cause_id: causeId.C05 },

            // Whitehead
            { acne_id: acneId.Whitehead, cause_id: causeId.C01 },
            { acne_id: acneId.Whitehead, cause_id: causeId.C02 },
            { acne_id: acneId.Whitehead, cause_id: causeId.C04 },
            { acne_id: acneId.Whitehead, cause_id: causeId.C05 },

            // Cyst
            { acne_id: acneId.Cyst, cause_id: causeId.C01 },
            { acne_id: acneId.Cyst, cause_id: causeId.C02 },
            { acne_id: acneId.Cyst, cause_id: causeId.C06 },
            { acne_id: acneId.Cyst, cause_id: causeId.C08 },
            { acne_id: acneId.Cyst, cause_id: causeId.C09 },
        ];

        for (const data of acneCausesRelational) {
            await client.query(
                `INSERT INTO acne_causes_relational(acne_id, cause_id) VALUES($1, $2)`,
                [data.acne_id, data.cause_id]
            );
        }

        await client.query('COMMIT');

        console.log('Acne causes relational seeding completed.');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Acne causes relational seeding failed:', error);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

seed();