import express from 'express';
import cors from 'cors';
import planosRoutes from './routers/plano.routes';
import * as dotenv from 'dotenv'; 

// 2. <-- ADICIONE: Carrega o arquivo .env
dotenv.config();

const app = express();
const port = process.env.Port || 5080;
app.use(cors());
app.use(
    express.urlencoded({
        extended: true
    })
);
app.use(express.json());

app.use('/api/planos',planosRoutes);
app.listen(port, async () =>
    console.log(`Iniciada aplicação na porta ${port}!`)//config da porta
);
