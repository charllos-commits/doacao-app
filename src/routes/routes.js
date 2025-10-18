const express = require('express');
const router = express.Router();

// Importação explícita (boa prática no Node moderno)
const donorController = require('../controllers/donorController.js');

// 🩸 Rota principal (Tela 1: Home e Cadastro)
router
  .route('/')
  .get(donorController.renderHome)   // Renderiza página inicial
  .post(donorController.register);   // Registra novo doador

// 🧭 Tela 2: Busca de Necessidades
router.get('/search', donorController.searchNeeds);

// 📋 Tela 3: Detalhes de Necessidade
router.get('/details/:id', donorController.renderDetails);

module.exports = router;
