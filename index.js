const express = require('express');
const multer = require('multer');
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.post('/pdf-to-text', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se recibió ningún archivo' });
  }

  if (req.file.mimetype !== 'application/pdf') {
    return res.status(400).json({ error: 'El archivo debe ser un PDF' });
  }

  const tmpFile = path.join(os.tmpdir(), `pdf-${Date.now()}.pdf`);

  try {
    fs.writeFileSync(tmpFile, req.file.buffer);

    const text = await new Promise((resolve, reject) => {
      execFile('pdftotext', [tmpFile, '-'], (err, stdout) => {
        if (err) return reject(err);
        resolve(stdout);
      });
    });

    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: 'Error al procesar el PDF', details: err.message });
  } finally {
    fs.unlink(tmpFile, () => {});
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
