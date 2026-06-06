from fastapi import FastAPI

from app.camera import router as camera_router
from app.encoding import router as encoding_router
from app.recognition import router as recognition_router

app = FastAPI(title='Smart Attendance AI Service', version='1.0.0')

app.include_router(recognition_router, prefix='/recognize', tags=['recognition'])
app.include_router(encoding_router, prefix='/register-face', tags=['encoding'])
app.include_router(camera_router, prefix='/camera-status', tags=['camera'])


@app.get('/health')
def health_check():
    return {'status': 'ok', 'service': 'smart-attendance-ai'}
