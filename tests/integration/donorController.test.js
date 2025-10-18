const donorController = require('../../src/controllers/donorController');
const httpMocks = require('node-mocks-http');

// Mock da API para isolar o Controller
jest.mock('../../src/api/donationAPI.js', () => {
    return {
        registerDonor: jest.fn(),
        getBloodNeeds: jest.fn(),
    };
});

// Importamos diretamente as funções mockadas para poder manipulá-las no teste
const { registerDonor, getBloodNeeds } = require('../../src/api/donationAPI.js');

describe('Testes Unitários: donorController', () => { // Mudando para Unitário, pois está isolando a API

    let req, res, next;

    beforeEach(() => {
        req = httpMocks.createRequest();
        res = httpMocks.createResponse();
        next = jest.fn();
        res.render = jest.fn();
        res.redirect = jest.fn(); // MOCK: Adicionado mock para res.redirect
        // Mocking para o caso de erro, garantindo que o status e o body possam ser verificados
        res.status = jest.fn(() => res); 
        res.send = jest.fn(() => res); // MOCK: Adicionado mock para res.send
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // ----------------------------------------------------
    // TESTES DE renderHome (MANTIDOS - ESTAVAM CORRETOS)
    // ----------------------------------------------------

    test('renderHome deve renderizar a view "index" sem mensagens', () => {
        donorController.renderHome(req, res);
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: '',
            error: ''
        });
    });

    test('renderHome deve renderizar a view "index" com mensagem de sucesso', () => {
        req.query.message = 'Sucesso no registro!';
        donorController.renderHome(req, res);
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: 'Sucesso no registro!',
            error: ''
        });
    });

    test('renderHome deve renderizar a view "index" com mensagem de erro', () => {
        req.query.error = 'Dados inválidos.';
        donorController.renderHome(req, res);
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: '',
            error: 'Dados inválidos.'
        });
    });

    // ----------------------------------------------------
    // TESTES DE register (CORRIGIDOS PARA ASYNC/AWAIT E REDIRECT)
    // ----------------------------------------------------

    // ✅ CORREÇÃO 1: Usando mockResolvedValue e await para SUCESSO.
    // Assumimos que o sucesso deve REDIRECIONAR.
    test('register deve chamar a API e REDIRECIONAR para a home com mensagem de sucesso', async () => {
        const successMessage = 'Doador registrado com sucesso';
        // Mock: Simula o retorno de sucesso da API
        registerDonor.mockResolvedValue({ success: true, message: successMessage });
        req.body = { name: 'Teste', blood_type: 'O+' };

        await donorController.register(req, res); // Chama a função e espera a Promise

        expect(registerDonor).toHaveBeenCalledWith(req.body);
        // ✅ Verifica o redirecionamento com a query string de sucesso
        expect(res.redirect).toHaveBeenCalledWith(`/?message=${encodeURIComponent(successMessage)}`);
        expect(res.render).not.toHaveBeenCalled();
    });

    // ✅ CORREÇÃO 2: Usando mockResolvedValue para simular falha de lógica da API
    // Assumimos que a falha de lógica da API RENDERIZA a página com erro.
    test('register deve chamar a API e RENDERIZAR a home com mensagem de erro da API', async () => { // ✅ Adicionado 'async'
        const errorMessage = 'Tipo sanguíneo inválido.';
        
        // Mock: Simula que a API retorna um objeto com 'success: false'
        registerDonor.mockResolvedValue({ success: false, message: errorMessage }); 
        
        req.body = { name: 'Teste', blood_type: 'X' };

        await donorController.register(req, res); // ✅ Adicionado 'await'

        expect(registerDonor).toHaveBeenCalledWith(req.body);
        // ✅ Verifica o render com o erro
        expect(res.render).toHaveBeenCalledWith('index', {
            title: 'Seja um Doador',
            message: '',
            // O Controller provavelmente está montando o erro dessa forma
            error: `Erro ao registrar: ${errorMessage}` 
        });
        expect(res.redirect).not.toHaveBeenCalled();
    });

    // ✅ CORREÇÃO 3: Usando mockRejectedValue para simular erro inesperado/conexão
    // Cobre o bloco CATCH do seu Controller.
    test('register deve capturar erro inesperado (rejeição de Promise) e retornar 500', async () => { // ✅ Adicionado 'async'
        const unexpectedError = new Error('Erro de conexão simulada');
        
        // Mock: Simula que a Promise foi rejeitada (falha de rede/servidor)
        registerDonor.mockRejectedValue(unexpectedError);
        
        req.body = { name: 'Teste', blood_type: 'O+' };

        await donorController.register(req, res); // ✅ Adicionado 'await'

        // Verifica o status 500
        expect(res.status).toHaveBeenCalledWith(500); 
        // Verifica se a resposta foi finalizada (enviando a mensagem 500)
        expect(res.send).toHaveBeenCalledWith('Erro interno do servidor');
        expect(res.render).not.toHaveBeenCalled(); 
        expect(res.redirect).not.toHaveBeenCalled();
    });

    // ----------------------------------------------------
    // TESTES DE searchNeeds e renderDetails (CORRIGIDOS E EXPANDIDOS)
    // ----------------------------------------------------

    test('searchNeeds deve buscar necessidades e renderizar a view "search" com resultados', async () => { // Adicionando async/await por segurança
        getBloodNeeds.mockResolvedValue([{ id: 1, hospital: 'ABC' }]); // Usando mockResolvedValue
        req.query.city = 'Campinas';

        await donorController.searchNeeds(req, res);

        expect(getBloodNeeds).toHaveBeenCalledWith('Campinas');
        expect(res.render).toHaveBeenCalledWith('search', {
            title: 'Buscar Necessidades',
            city: 'Campinas',
            needs: [{ id: 1, hospital: 'ABC' }]
        });
    });
    
    // ✅ TESTE NOVO/CORRIGIDO: Captura erro inesperado na busca de necessidades (try/catch)
    // Cobre o bloco CATCH da função searchNeeds.
    test('searchNeeds deve capturar erro inesperado na busca e retornar 500', async () => {
        const unexpectedError = new Error('Erro de rede na busca');
        getBloodNeeds.mockRejectedValue(unexpectedError);
        req.query.city = 'Campinas';

        await donorController.searchNeeds(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith('Erro interno do servidor');
        expect(res.render).not.toHaveBeenCalled();
    });

    test('searchNeeds deve renderizar a view "search" sem resultados e com fallback de cidade', async () => { // Adicionando async/await por segurança
        // Mocking se houver chamada ao getBloodNeeds
        getBloodNeeds.mockResolvedValue([]); 
        req.query.city = undefined;

        await donorController.searchNeeds(req, res);

        // O Controller NÃO DEVE chamar a API se a cidade for indefinida/vazia (assumindo lógica de otimização)
        // SE o seu controller chamar a API sem cidade para obter TUDO, mude para: expect(getBloodNeeds).toHaveBeenCalledWith(undefined);
        expect(getBloodNeeds).not.toHaveBeenCalled(); 
        expect(res.render).toHaveBeenCalledWith('search', {
            title: 'Buscar Necessidades',
            city: 'Localização',
            needs: []
        });
    });
    
    // Assumindo que renderDetails depende da mesma função getBloodNeeds:
    test('renderDetails deve buscar o detalhe e renderizar a view "details" (sucesso)', async () => {
        // Mocka o retorno de todas as necessidades, e o Controller deve filtrar pelo ID
        getBloodNeeds.mockResolvedValue([
            { id: 100, hospital: 'Outro' },
            { id: 101, hospital: 'Hospital Central', urgency: 'Alta' }
        ]);

        req.params.id = '101';

        await donorController.renderDetails(req, res);

        // O Controller DEVE chamar getBloodNeeds para buscar a lista
        expect(getBloodNeeds).toHaveBeenCalled(); 
        expect(res.render).toHaveBeenCalledWith('details', {
            title: 'Detalhes da Necessidade',
            need: { id: 101, hospital: 'Hospital Central', urgency: 'Alta' }
        });
    });

    test('renderDetails deve retornar 404 para ID inexistente', async () => {
        // Mocka o retorno para garantir que o Controller não encontre o ID
        getBloodNeeds.mockResolvedValue([
            { id: 100, hospital: 'Outro' }
        ]); 

        req.params.id = '999';

        await donorController.renderDetails(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.send).toHaveBeenCalledWith('Necessidade não encontrada.');
        expect(res.render).not.toHaveBeenCalled();
    });

    // ✅ TESTE NOVO/CORRIGIDO: Captura erro inesperado nos detalhes (try/catch)
    // Cobre o bloco CATCH da função renderDetails.
    test('renderDetails deve capturar erro inesperado na busca e retornar 500', async () => {
        const unexpectedError = new Error('Erro de rede nos detalhes');
        getBloodNeeds.mockRejectedValue(unexpectedError);
        req.params.id = '101';

        await donorController.renderDetails(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith('Erro interno do servidor');
        expect(res.render).not.toHaveBeenCalled();
    });
});