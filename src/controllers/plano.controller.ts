// src/controllers/plano.controller.ts

import { Response, Request } from 'express';
import { PlanoService } from '../services/plano.service';
import { GetPlanosRequest, PlanoDTO } from '../types/db.types';
import { LessonPlanInput, GeneratedLessonPlan } from '../types/lesson-plan.types';

const planoService = new PlanoService();

export class PlanoController {
    
    // POST /api/planos (Criação/Geração)
    public async createPlan(req: Request<{}, {}, LessonPlanInput>, res: Response<GeneratedLessonPlan | { error: string }>): Promise<void> {
        const input: LessonPlanInput = req.body;

        // Validação de Entradas Críticas
        if (!input.nivel_ensino || !input.componente || !input.tema || !input.user_id) {
            res.status(400).json({ error: 'Nível, Componente, Tema e ID do Usuário são obrigatórios.' });
            return;
        }

        try {
            // Chama o Service: IA e DB
            const planoGerado = await planoService.generateAndSavePlan(input);

            res.status(201).json(planoGerado);

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido.';
            console.error('Erro no Controller (Criação):', errorMessage);
            res.status(500).json({ error: `Erro no servidor: ${errorMessage}` });
        }
    }

    // GET /api/planos?userId=... (Listagem)
    public async getPlanos(req: GetPlanosRequest, res: Response<PlanoDTO[] | { error: string }>): Promise<void> {
        const user_id = req.params.id;
       // const userId = (req as any).userId.body;

        if (!user_id) {
            res.status(400).json({ error: 'O query parameter "userId" é obrigatório para listagem.' });
            return;
        }

        try {
            // Chama o Service: Apenas DB
            const planos = await planoService.getPlanosByUserId(user_id);

            res.status(200).json(planos);

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido.';
            console.error('Erro no Controller (Listagem):', errorMessage);
            res.status(500).json({ error: `Erro interno do servidor: ${errorMessage}` });
        }
    }
}