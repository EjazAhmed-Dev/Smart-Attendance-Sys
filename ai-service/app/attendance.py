def mark_attendance(student_id: str, confidence: float):
    return {
        'student_id': student_id,
        'confidence': confidence,
        'status': 'present'
    }
