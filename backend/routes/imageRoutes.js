import express from 'express';
import { proxyImage } from '../controllers/imageController.js';

const router = express.Router();

router.get('/proxy', proxyImage);

export default router;
