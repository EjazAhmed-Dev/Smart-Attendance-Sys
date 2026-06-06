#!/usr/bin/env node
import fs from 'fs/promises';
import path from 'path';

const BASE = process.cwd();
const dataPath = path.join(BASE, 'test-data', 'students.json');
const server = process.env.SEED_SERVER_URL || 'http://localhost:3000';

async function main() {
  let students;
  try {
    students = JSON.parse(await fs.readFile(dataPath, 'utf8'));
  } catch (err) {
    console.error('Failed to read students.json', err);
    process.exit(1);
  }

  for (const s of students) {
    console.log(`Seeding ${s.student_id} ...`);
    const images = s.reference_image_paths || [];

    const form = new FormData();
    form.append('student_id', s.student_id);
    if (s.full_name) form.append('full_name', s.full_name);
    if (s.department) form.append('department', s.department);
    if (s.semester) form.append('semester', s.semester);
    if (s.email) form.append('email', s.email);
    if (s.phone) form.append('phone', s.phone);

    for (const imgRel of images) {
      // Normalize relative paths: allow entries like "../file.jpg" or "images/file.jpg"
      let imgPath = imgRel;
      if (!path.isAbsolute(imgPath)) {
        // If the path starts with ../, resolve relative to repo root
        imgPath = path.join(BASE, imgRel.replace(/^\.\.[\\/]/, ''));
        // If still looks like it points to repo root file (e.g. ../filename), try BASE
        if (!(await existsSafe(imgPath))) {
          imgPath = path.join(BASE, 'test-data', imgRel);
        }
      }

      if (!(await existsSafe(imgPath))) {
        console.warn(`  image not found: ${imgPath} — skipping`);
        continue;
      }

      try {
        const buf = await fs.readFile(imgPath);
        const blob = new Blob([buf]);
        form.append('images', blob, path.basename(imgPath));
      } catch (err) {
        console.error('  failed reading image', imgPath, err);
      }
    }

    const url = images.length > 0 ? `${server}/api/students` : `${server}/api/uploads`;
    try {
      const res = await fetch(url, { method: 'POST', body: form });
      const text = await res.text();
      console.log(`  -> ${res.status} ${res.statusText}: ${text}`);
    } catch (err) {
      console.error('  request failed', err);
    }
  }
}

async function existsSafe(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

main();
