import io
import os
import sys
import threading
import warnings
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, ImageOps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import pipeline
from hasil_web import jalankan_lengkap
from info_jenis import KURANG_YAKIN

FOLDER_HASIL = os.path.abspath(
    os.getenv('RESULT_DIR', os.path.join(pipeline.PROYEK, 'hasil_foto'))
)

MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB
SKIP_KURANG_YAKIN = False

MODEL = {}
KUNCI = threading.Lock()


@asynccontextmanager
async def siklus(app: FastAPI):
    os.makedirs(FOLDER_HASIL, exist_ok=True)
    MODEL['detektor'] = pipeline.muat_deteksi()
    MODEL['model'], MODEL['kelas'] = pipeline.muat_jenis()
    yield


app = FastAPI(title='Detacne ML API', lifespan=siklus)


@app.post('/scan')
def scan(photo: UploadFile = File(...)):
    data = photo.file.read()
    if not data:
        raise HTTPException(status_code=400, detail='File foto kosong.')
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail='Ukuran foto maksimal 15 MB.')

    try:
        with warnings.catch_warnings():
            warnings.simplefilter('error', Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data), formats=['JPEG', 'PNG']) as img:
                gambar = ImageOps.exif_transpose(img).convert('RGB')
    except Exception:
        raise HTTPException(status_code=400, detail='File bukan foto JPG/PNG yang valid.')

    with KUNCI:
        raw_result = jalankan_lengkap(
            gambar,
            MODEL['detektor'],
            MODEL['model'],
            MODEL['kelas'],
            folder_simpan=FOLDER_HASIL,
        )

    acne = [
        {
            'acneName': item['jenis'],
            'jumlah': item['jumlah'],
        }
        for item in raw_result['ringkasan']
        if not (SKIP_KURANG_YAKIN and item['jenis'] == KURANG_YAKIN)
    ]

    return {
        'imageKey': raw_result['foto_hasil'],
        'acne': acne,
    }