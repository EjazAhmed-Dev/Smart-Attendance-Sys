from fastapi import APIRouter

router = APIRouter()


@router.get('/')
def camera_status():
    return {
        'status': 'online',
        'stream_health': 'unknown',
        'latency_ms': None
    }
