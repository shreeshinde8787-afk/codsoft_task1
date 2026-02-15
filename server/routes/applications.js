const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const auth = require('../middleware/auth');
const multer = require('multer');

const router = express.Router();
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

/*
=============================
APPLY TO JOB
=============================
*/
router.post('/', auth, upload.single('resume'), async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: 'Job ID required' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const existing = await Application.findOne({
      job: jobId,
      candidate: req.user._id,
    });

    if (existing) {
      return res.status(400).json({ message: 'Already applied' });
    }

    const application = new Application({
      job: jobId,
      candidate: req.user._id,
      resume: req.file ? req.file.path.replace(/\\/g, "/") : null,
      status: 'pending',
      reply: ''
    });

    await application.save();

    const populated = await Application.findById(application._id)
      .populate('job', 'title company location')
      .populate('candidate', 'name email');

    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/*
=============================
CANDIDATE VIEW MY APPLICATIONS
=============================
*/
router.get('/candidate/my', auth, async (req, res) => {
  try {
    const applications = await Application.find({
      candidate: req.user._id,
    })
      .populate('job', 'title company location')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/*
=============================
EMPLOYER VIEW APPLICATIONS
=============================
*/
router.get('/employer/my', auth, async (req, res) => {
  try {
    const jobs = await Job.find({
      employer: req.user._id,
    });

    const jobIds = jobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .populate('job', 'title company location')
      .populate('candidate', 'name email')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/*
=============================
UPDATE STATUS + REPLY
=============================
*/
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, reply } = req.body;

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const job = await Job.findById(application.job);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check employer owns this job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    // Update status
    if (status && ['approved', 'rejected', 'pending'].includes(status)) {
      application.status = status;
    }

    // Update reply
    if (reply !== undefined) {
      application.reply = reply;
    }

    await application.save();

    const updated = await Application.findById(application._id)
      .populate('job', 'title company location')
      .populate('candidate', 'name email');

    res.json(updated);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
