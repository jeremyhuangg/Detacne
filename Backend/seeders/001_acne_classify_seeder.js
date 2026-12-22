
import { Pool } from 'pg';
import { nanoid } from 'nanoid';

const pool = new Pool();

const acneClassify = [
    {
        id: nanoid(16),
        acne: 'Pustule',
        description: 'Jerawat meradang berupa benjolan merah dengan titik putih atau kekuningan berisi nanah di tengahnya. Sebaiknya tidak dipencet karena bisa memicu infeksi dan meninggalkan bekas.',
    },
    {
        id: nanoid(16),
        acne: 'Papula',
        description: 'Jerawat meradang berupa benjolan kecil berwarna kemerahan, terasa agak keras atau nyeri saat disentuh, dan belum berisi nanah. Hindari memencetnya agar radang tidak makin parah.',
    },
    {
        id: nanoid(16),
        acne: 'Blackhead',
        description: 'Komedo hitam yang muncul saat pori-pori tersumbat minyak dan sel kulit mati, sementara lubang porinya tetap terbuka. Warna hitamnya muncul karena minyak di dalam pori terkena udara, bukan karena wajah kotor.',
    },
    {
        id: nanoid(16),
        acne: 'Whitehead',
        description: 'Komedo putih berupa bintik kecil berwarna putih atau sewarna kulit. Terbentuk saat minyak dan sel kulit mati tersumbat di dalam pori yang tertutup lapisan kulit tipis.',
    },
    {
        id: nanoid(16),
        acne: 'Cyst',
        description: 'Jerawat meradang parah berupa benjolan besar yang terasa dalam, nyeri, dan berisi cairan di bawah kulit. Jenis ini mudah meninggalkan bekas luka (bopeng), sehingga sebaiknya diperiksakan ke dokter kulit.',
    },
];

async function seed() {
    try {
        await pool.query('BEGIN');

        for (const data of acneClassify) {
            await pool.query(
                'INSERT INTO acne_classify (id, acne, description) VALUES ($1, $2, $3)',
                [data.id, data.acne, data.description]
            );
        }

        await pool.query('COMMIT');

        console.log('Acne classify seeding completed.');
    } catch (error) {
        await pool.query('ROLLBACK');
        console.error('Acne classify seeding failed:', error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seed();
