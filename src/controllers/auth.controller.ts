import { Request, Response } from 'express';
// Adapte o caminho abaixo se o seu cliente Supabase estiver em outro lugar
import { supabase } from '../config/supabase.config';

/**
 * Cadastra um novo usuário no Supabase.
 * Rota: POST /api/auth/signup
 */
export const signUp = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email e senha são obrigatórios.' });
        }

        // 1. Chama o método de cadastro do Supabase
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            console.error('Erro Supabase (Cadastro):', error.message);
            return res.status(500).json({ 
                error: 'Falha no cadastro de usuário.', 
                details: error.message 
            });
        }

        // 2. Retorna a sessão (que contém o token de acesso)
        return res.status(201).json({
            message: 'Usuário criado. Verifique seu email para confirmar.',
            user: data.user,
            session: data.session
        });

    } catch (e) {
        console.error('Erro inesperado no Controller (Cadastro):', e);
        return res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};

/**
 * Autentica um usuário existente.
 * Rota: POST /api/auth/signin
 */
export const signIn = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email e senha são obrigatórios.' });
        }

        // 1. Chama o método de login do Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            console.error('Erro Supabase (Login):', error.message);
            return res.status(401).json({ 
                error: 'Falha na autenticação. Verifique seu email e senha.', 
                details: error.message 
            });
        }

        // 2. Retorna a sessão (que contém o token de acesso)
        return res.status(200).json({
            message: 'Login bem-sucedido.',
            user: data.user,
            session: data.session
        });

    } catch (e) {
        console.error('Erro inesperado no Controller (Login):', e);
        return res.status(500).json({ error: 'Erro interno do servidor.' });
    }
};