from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
from app.vision import detect_face_boxes, extract_face_embedding, load_image_from_url

router = APIRouter()


class RegisterFaceRequest(BaseModel):
    student_id: str
    image_url: HttpUrl
    capture_type: str | None = None


@router.post('/')
async def register_face(payload: RegisterFaceRequest):
    try:
        img = load_image_from_url(str(payload.image_url))
        face_boxes = detect_face_boxes(img)
        if not face_boxes:
            raise HTTPException(status_code=400, detail='no face found')

        encoding = extract_face_embedding(img, face_boxes[0])
        if encoding is None:
            raise HTTPException(status_code=400, detail='no face found')

        return {
            'result': 'ok',
            'student_id': payload.student_id,
            'encoding': encoding.tolist()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
