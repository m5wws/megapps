
import express from 'express';
import bcrypt from 'bcrypt';

const router = express.Router();

// Generate hash for 'hellobeni' at startup to ensure it matches exactly
// This fulfills the requirement to hash 'hellobeni' and compare securely
const SALT_ROUNDS = 10;
const TARGET_PASSWORD = 'hellobeni';
const TARGET_HASH = bcrypt.hashSync(TARGET_PASSWORD, SALT_ROUNDS);

router.post('/validate-password', async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required' });
    }

    // Compare incoming password with the stored hash
    const isValid = await bcrypt.compare(password, TARGET_HASH);

    if (isValid) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: 'Invalid password' });
    }
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ success: false, message: 'Authentication failed' });
  }
});

export default router;
