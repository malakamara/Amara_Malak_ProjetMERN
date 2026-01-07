import express from 'express';
import {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getProfile,
  updateProfile
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getUsers);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

router.get('/:userId/profile', getProfile);
router.put('/:userId/profile', updateProfile);

export default router;

