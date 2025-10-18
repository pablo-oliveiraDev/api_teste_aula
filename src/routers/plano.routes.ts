// src/routes/plano.routes.ts

import { Router } from 'express';
import { PlanoController } from '../controllers/plano.controller';

const router = Router();
const planoController = new PlanoController();

// Rota de listagem (GET) e Criação (POST)
router.get('/', planoController.getPlanos.bind(planoController));
router.post('/', planoController.createPlan.bind(planoController));

export default router;