Test data for Smart Attendance AI

- `students.json` contains example student records you can use for testing.
- Place reference image files under `test-data/images/` and update `reference_image_paths` in `students.json` to point to those files (relative paths).

How to use:
1. Copy or move image files into `test-data/images/`.
2. Update `reference_image_paths` entries in `students.json` to reference the image file paths (for example: `images/S-1001/front.jpg`).
3. Optionally write a small script to POST the images and student metadata to `/api/students` or `/api/uploads`.

Example curl (Windows PowerShell):

```powershell
# POST enrollment (with full student metadata and images)
curl --% -i -X POST -F "student_id=S-1001" -F "full_name=Test Student" -F "department=Computer Science" -F "semester=1" -F "email=test@student.com" -F "phone=1234567890" -F "images=@C:\\path\\to\\test-data\\images\\front.jpg" http://localhost:3000/api/students

# POST minimal upload (student_id + images)
curl --% -i -X POST -F "student_id=S-1002" -F "images=@C:\\path\\to\\test-data\\images\\front.jpg" http://localhost:3000/api/uploads
```

If you want, I can also create a small Node script to read `students.json` and automatically POST entries and images to your local dev server.