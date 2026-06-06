from __future__ import annotations

import cv2
import httpx
import numpy as np


_FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')


def decode_image_bytes(image_bytes: bytes):
    image_array = np.frombuffer(image_bytes, np.uint8)
    return cv2.imdecode(image_array, cv2.IMREAD_COLOR)


def extract_first_jpeg_frame(response: httpx.Response) -> bytes:
    buffer = bytearray()

    for chunk in response.iter_bytes():
      buffer.extend(chunk)

      start = buffer.find(b'\xff\xd8')
      if start == -1:
          continue

      end = buffer.find(b'\xff\xd9', start + 2)
      if end == -1:
          continue

      return bytes(buffer[start : end + 2])

    raise ValueError('no jpeg frame found')


def load_image_from_url(image_url: str):
    with httpx.stream('GET', image_url, timeout=15.0, follow_redirects=True) as response:
        response.raise_for_status()

        content_type = response.headers.get('content-type', '')
        if content_type.startswith('image/'):
            raw_bytes = response.read()
        elif 'multipart' in content_type or 'stream' in content_type:
            raw_bytes = extract_first_jpeg_frame(response)
        else:
            raw_bytes = response.read()

    image = decode_image_bytes(raw_bytes)
    if image is None:
        raise ValueError('invalid image')

    return image


def detect_face_boxes(image_bgr) -> list[tuple[int, int, int, int]]:
    gray_image = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    detections = _FACE_CASCADE.detectMultiScale(gray_image, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
    return [(int(x), int(y), int(width), int(height)) for (x, y, width, height) in detections]


def extract_face_embedding(image_bgr, face_box: tuple[int, int, int, int] | None = None):
    if face_box is None:
        boxes = detect_face_boxes(image_bgr)
        if not boxes:
            return None
        face_box = max(boxes, key=lambda box: box[2] * box[3])

    x, y, width, height = face_box
    cropped = image_bgr[y : y + height, x : x + width]
    if cropped.size == 0:
        return None

    gray_face = cv2.cvtColor(cropped, cv2.COLOR_BGR2GRAY)
    normalized_face = cv2.resize(gray_face, (100, 100), interpolation=cv2.INTER_AREA)
    normalized_face = cv2.equalizeHist(normalized_face)
    embedding = normalized_face.astype(np.float32).flatten()
    embedding -= float(np.mean(embedding))
    std_dev = float(np.std(embedding))
    if std_dev > 1e-6:
        embedding /= std_dev
    return embedding


def cosine_distance(left: np.ndarray, right: np.ndarray) -> float:
    left_norm = float(np.linalg.norm(left))
    right_norm = float(np.linalg.norm(right))
    if left_norm == 0.0 or right_norm == 0.0:
        return 1.0

    similarity = float(np.dot(left, right) / (left_norm * right_norm))
    return 1.0 - max(-1.0, min(1.0, similarity))