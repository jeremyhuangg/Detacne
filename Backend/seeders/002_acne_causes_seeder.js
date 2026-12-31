import 'dotenv/config';
import { Pool } from 'pg';
import { nanoid } from 'nanoid';

const pool = new Pool();

const acneCauses = [
    {
        id: nanoid(16),
        cause: 'Pori-pori tersumbat minyak berlebih dan sel kulit mati',
    },
    {
        id: nanoid(16),
        cause: 'Perubahan hormon (pubertas, haid, stres) dan faktor keturunan',
    },
    {
        id: nanoid(16),
        cause: 'Lubang pori terbuka sehingga minyak terkena udara dan berubah gelap',
    },
    {
        id: nanoid(16),
        cause: 'Lubang pori tertutup kulit tipis sehingga sumbatan terperangkap',
    },
    {
        id: nanoid(16),
        cause: 'Skincare/makeup berat, gesekan masker atau helm, dan sering menyentuh wajah',
    },
    {
        id: nanoid(16),
        cause: 'Pertumbuhan bakteri dan peradangan pada pori yang tersumbat',
    },
    {
        id: nanoid(16),
        cause: 'Pertumbuhan bakteri dan reaksi radang di pori hingga terbentuk nanah',
    },
    {
        id: nanoid(16),
        cause: 'Kebiasaan memencet atau menggaruk jerawat sehingga radang makin parah',
    },
    {
        id: nanoid(16),
        cause: 'Sumbatan pori pecah parah di lapisan kulit dalam dan memicu radang besar',
    },
];

async function seed() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        for (const data of acneCauses) {
            await client.query(
                'INSERT INTO acne_causes(id, cause) VALUES ($1, $2)',
                [data.id, data.cause]
            );
        }

        await client.query('COMMIT');

        console.log('Acne causes seeding completed.');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Acne causes seeding failed:', error);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
}

seed();