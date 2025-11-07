import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';

const records = [];
const csvPath = path.join(process.cwd(), 'data.csv');

function loadCSV() {
  return new Promise((resolve, reject) => {
    const temp = [];
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => temp.push(row))
      .on('end', () => resolve(temp))
      .on('error', (err) => reject(err));
  });
}

function normalize(s) {
  return (s || '').toString().trim().replace(/[\s\-_\.]/g, '').toUpperCase();
}

export default async function handler(req, res) {
  const q = normalize(req.query.q || '');
  if (!q) return res.status(400).json({ message: 'Kod girilmedi.' });

  const data = await loadCSV();
  const found = data.find(
    (r) => normalize(r.company_code) === q || normalize(r.our_code) === q
  );

  if (!found) return res.status(404).json({ message: 'Ürün bulunamadı.' });

  if (normalize(found.company_code) === q) {
    return res.status(200).json({
      input_company: found.company_name,
      input_code: found.company_code,
      output_company: found.our_company_name,
      output_code: found.our_code,
    });
  } else {
    return res.status(200).json({
      input_company: found.our_company_name,
      input_code: found.our_code,
      output_company: found.company_name,
      output_code: found.company_code,
    });
  }
}
