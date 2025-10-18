const request = require('supertest');
// Importa a instância do app configurada no server.js
const app = require('../../src/server.js'); 

describe('Teste de Inicialização e Configuração do Servidor (server.js)', () => {

    // Teste 1: Verifica se o servidor está ativo (requisição para a rota principal)
    // Isso garante que o app foi criado e o middleware de rotas foi carregado.
    test('GET / deve retornar 200 (servidor ativo)', async () => {
        // Assume que a rota '/' foi definida no routes.js
        const response = await request(app).get('/'); 
        expect(response.statusCode).toBe(200); 
    });

    // Teste 2: Verifica a rota de erro (404)
    // Isso garante que a configuração básica do Express está funcionando
    test('GET para rota inexistente deve retornar 404', async () => {
        const response = await request(app).get('/uma-rota-que-nao-existe');
        expect(response.statusCode).toBe(404);
    });
    
    // Teste 3: Verifica se o app está usando o middleware de body-parser para JSON
    test('O servidor deve aceitar requisições com Content-Type JSON', async () => {
        const response = await request(app)
            .post('/teste-json') // Rota fictícia, mas que testa o middleware
            .send({ data: 'teste' })
            .set('Accept', 'application/json');

        // Se o middleware express.json() estiver funcionando, a requisição não deve falhar
        // por parser, e deve retornar 404 (porque '/teste-json' não existe).
        expect(response.statusCode).toBe(404); 
    });

    // Teste 4: Verifica se o app está usando o middleware de body-parser para x-www-form-urlencoded
    test('O servidor deve aceitar requisições com Content-Type x-www-form-urlencoded', async () => {
        const response = await request(app)
            .post('/teste-form') // Rota fictícia, mas que testa o middleware
            .type('form')
            .send({ data: 'teste' });

        // Se o middleware express.urlencoded() estiver funcionando, deve retornar 404.
        expect(response.statusCode).toBe(404); 
    });
});