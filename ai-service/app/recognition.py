from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, HttpUrl
import numpy as np
from app.vision import cosine_distance, detect_face_boxes, extract_face_embedding, load_image_from_url

router = APIRouter()


class KnownStudent(BaseModel):
    student_id: str
    full_name: str | None = None
    encoding: list[float]


class RecognizeRequest(BaseModel):
    frame_url: HttpUrl
    camera_id: str | None = None
    known_students: list[KnownStudent] = Field(default_factory=list)


@router.post('/')
def recognize_face(payload: RecognizeRequest):
    try:
        image = load_image_from_url(str(payload.frame_url))
        face_boxes = detect_face_boxes(image)

        if not face_boxes:
            return {
                'result': 'unknown',
                'detected_name': None,
                'student_id': None,
                'confidence': 0.0,
                'faces_detected': 0,
                'camera_id': payload.camera_id
            }

        face_embeddings = [embedding for box in face_boxes if (embedding := extract_face_embedding(image, box)) is not None]
        if not face_embeddings:
            return {
                'result': 'unknown',
                'detected_name': None,
                'student_id': None,
                'confidence': 0.0,
                'faces_detected': len(face_boxes),
                'camera_id': payload.camera_id
            }

        if not payload.known_students:
            return {
                'result': 'face_detected',
                'detected_name': None,
                'student_id': None,
                'confidence': 0.0,
                'faces_detected': len(face_boxes),
                'camera_id': payload.camera_id
            }

        best_match = None
        best_distance = 1.0

        for face_embedding in face_embeddings:
            known_students = []
            known_encodings = []

            for student in payload.known_students:
                known_encoding = np.array(student.encoding, dtype=np.float32).reshape(-1)
                if known_encoding.size != face_embedding.size:
                    continue

                known_students.append(student)
                known_encodings.append(known_encoding)

            if not known_encodings:
                continue

            distances = [cosine_distance(known_embedding, face_embedding) for known_embedding in known_encodings]
            if len(distances) == 0:
                continue

            index = int(np.argmin(np.array(distances, dtype=np.float32)))
            distance = float(distances[index])
            if distance < best_distance:
                best_distance = distance
                best_match = known_students[index]

        if best_match is None:
            return {
                'result': 'unknown',
                'detected_name': None,
                'student_id': None,
                'confidence': 0.0,
                'faces_detected': len(face_boxes),
                'camera_id': payload.camera_id
            }

        confidence = max(0.0, min(1.0, 1.0 - best_distance))
        if best_distance > 0.42:
            return {
                'result': 'unknown',
                'detected_name': None,
                'student_id': None,
                'confidence': confidence,
                'faces_detected': len(face_boxes),
                'camera_id': payload.camera_id
            }

        return {
            'result': 'matched',
            'detected_name': best_match.full_name or best_match.student_id,
            'student_id': best_match.student_id,
            'confidence': confidence,
            'faces_detected': len(face_boxes),
            'camera_id': payload.camera_id
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
