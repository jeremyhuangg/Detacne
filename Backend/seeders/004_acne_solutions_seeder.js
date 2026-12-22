import { Pool } from 'pg';
import { nanoid } from 'nanoid';

const pool = new Pool();

const acneSolutions = [
    {
        id: nanoid(16),
        name: 'Benzoyl Peroxide',
        description: `Benzoyl Peroxide merupakan bahan aktif yang memiliki sifat antibakteri dan membantu mengurangi jumlah bakteri Cutibacterium acnes yang berperan dalam perkembangan jerawat meradang.
        Waktu penggunaan: Pagi atau malam hari`,
    },
    {
        id: nanoid(16),
        name: 'Adapalene',
        description: `Adapalene merupakan retinoid topikal yang membantu mempercepat pergantian sel kulit, mengatasi penyumbatan pori-pori, serta membantu meredakan jerawat meradang.
        Waktu penggunaan: Malam hari`,
    },
    {
        id: nanoid(16),
        name: 'Salicylic Acid',
        description: `Salicylic Acid merupakan BHA (Beta Hydroxy Acid) yang memiliki sifat komedolitik, yaitu membantu mengatasi penyumbatan pori-pori dengan mengangkat sel kulit mati dan mengurangi penumpukan material di dalam folikel rambut.
        Waktu penggunaan: Pagi dan malam hari`,
    },
    {
        id: nanoid(16),
        name: 'Azelaic Acid',
        description: `Azelaic Acid memiliki sifat anti-inflamasi, membantu mengurangi kemerahan pada kulit, dan membantu proses pengelupasan sel kulit mati sehingga mengatasi penyumbatan pori-pori.
        Waktu penggunaan: Pagi dan malam hari`,
    },
    {
        id: nanoid(16),
        name: 'Isotretinoin Oral',
        description: `Isotretinoin merupakan obat golongan retinoid yang bekerja dengan mengurangi produksi sebum, membantu mengontrol penyumbatan pori-pori, serta mengurangi peradangan pada kulit yang merupakan salah satu pilihan terapi utama untuk jerawat berat seperti cyst.
        Waktu penggunaan: Sesuai resep dan instruksi dokter`,
    },
    {
        id: nanoid(16),
        name: 'Benzoyl Peroxide',
        description: `Benzoyl Peroxide (BPO) memiliki sifat antibakteri yang membantu mengurangi jumlah bakteri Cutibacterium acnes serta membantu mengurangi peradangan pada kulit. Bahan ini dapat digunakan sebagai terapi pendamping sesuai evaluasi dokter.
        Waktu penggunaan: Pagi atau malam hari, sesuai arahan dokter`,
    },
    {
        id: nanoid(16),
        name: 'Adapalene',
        description: `Adapalene merupakan retinoid topikal yang membantu menormalisasi pergantian sel kulit dan mencegah penyumbatan pori-pori. Bahan ini dapat digunakan sebagai terapi pendamping untuk membantu mengontrol pembentukan komedo dan lesi jerawat baru sesuai evaluasi dokter.
        Waktu penggunaan: Malam hari, sesuai arahan dokter`,
    },
    {
        id: nanoid(16),
        name: 'Facial Cleanser',
        description: `Facial cleanser merupakan produk pembersih wajah yang membantu mengangkat kotoran, minyak berlebih, serta sisa makeup yang dapat menyumbat pori-pori dan memperburuk kondisi jerawat.
        Waktu penggunaan: Pagi dan malam hari`,
    },
    {
        id: nanoid(16),
        name: 'Moisturizer',
        description: `Moisturizer membantu menjaga kelembapan kulit dan mempertahankan skin barrier. Penggunaan pelembap penting untuk mengurangi risiko kulit kering dan iritasi akibat penggunaan bahan aktif.
        Waktu penggunaan: Pagi dan malam hari`,
    },
    {
        id: nanoid(16),
        name: 'Sunscreen',
        description: `Sunscreen merupakan produk perlindungan kulit dari paparan sinar ultraviolet (UV). Penggunaannya membantu mencegah kerusakan kulit dan mengurangi risiko hiperpigmentasi atau noda bekas jerawat menjadi semakin gelap.
        Waktu penggunaan: Pagi dan siang hari`,
    },
];

async function seed() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        for (const data of acneSolutions) {
            await client.query(
                'INSERT INTO acne_solutions(id, name, description) VALUES($1, $2, $3)',
                [data.id, data.name, data.description]
            );
        }

        await client.query('COMMIT');

        console.log('Acne solutions seeding completed.');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Acne solutions seeding failed:', error);
    } finally {
        client.release();
        await pool.end();
    }
}

seed();