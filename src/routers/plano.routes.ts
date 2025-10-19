// src/routes/plano.routes.ts

import { Router } from 'express';
import { PlanoController } from '../controllers/plano.controller';
import { signUp, signIn } from '../controllers/auth.controller';

const router = Router();
const planoController = new PlanoController();

// Rota de listagem (GET) e Criação (POST)
router.get('/:id', planoController.getPlanos.bind(planoController));
router.post('/', planoController.createPlan.bind(planoController));
router.post('/signup', signUp);
router.post('/signin', signIn);

export default router;
