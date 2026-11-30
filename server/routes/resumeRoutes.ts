import { Router } from 'express';
import multer from 'multer';
import { db } from '../database/jsonStore.ts';
import { requireAuth } from '../middleware/auth.ts';
import { parseResumePdf } from '../services/pdfParserService.ts';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype === 'application/pdf' ||
      file.originalname.toLowerCase().endsWith('.pdf')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are supported for resume upload.'));
    }
  },
});

router.get('/demo', (_req, res) => {
  const demoResumes = db.getDemoResumes();
  res.json({ resumes: demoResumes });
});

router.post('/parse', requireAuth, (req, res) => {
  upload.single('resume')(req, res, async (err) => {
    if (err) {
      res.status(400).json({
        success: false,
        error: err instanceof Error ? err.message : 'Invalid file upload.',
      });
      return;
    }

    if (!req.file || !req.file.buffer) {
      res.status(400).json({
        success: false,
        error: 'No PDF file received. Please attach a .pdf resume or pick a Demo Resume Profile.',
      });
      return;
    }

    const parsed = await parseResumePdf(req.file.buffer);
    if (!parsed.success) {
      res.status(422).json(parsed);
      return;
    }

    res.json(parsed);
  });
});

export default router;
