'use strict';

const multer = require('multer');

// Use memory storage so we can stream buffers to Cloudinary ourselves.
const storage = multer.memoryStorage();

// File filter: accept images and PDFs only
function fileFilter(req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Allowed: jpeg, png, webp, pdf`), false);
  }
}

const TEN_MB  = 10 * 1024 * 1024;
const FIVE_MB =  5 * 1024 * 1024;

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: TEN_MB }, // default upper limit; per-field checks below
});

/**
 * Multer fields definition for reimbursement document upload.
 * 7 document fields — each accepts a single file.
 */
const reimbursementFields = upload.fields([
  { name: 'mediclaim_card',    maxCount: 1 },
  { name: 'hospital_bill',     maxCount: 1 },
  { name: 'medicine_bill',     maxCount: 1 },
  { name: 'pathology_bill',    maxCount: 1 },
  { name: 'pathology_report',  maxCount: 1 },
  { name: 'bank_cheque',       maxCount: 1 },
  { name: 'pan_card',          maxCount: 1 },
]);

/**
 * Middleware wrapper that runs multer and then enforces per-field size limits.
 * Fields with a 5 MB limit: pan_card, bank_cheque.
 * All other fields: 10 MB.
 */
function reimbursementUpload(req, res, next) {
  reimbursementFields(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    }
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    // Per-field size enforcement
    const fiveMbFields = ['pan_card', 'bank_cheque'];
    const files = req.files || {};

    for (const fieldName of fiveMbFields) {
      if (files[fieldName] && files[fieldName][0]) {
        if (files[fieldName][0].size > FIVE_MB) {
          return res.status(400).json({
            success: false,
            message: `${fieldName} must be 5 MB or less`,
          });
        }
      }
    }

    next();
  });
}

module.exports = { reimbursementUpload };
