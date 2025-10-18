module.exports = {
  // Ambiente de testes (Node.js é ideal para backend)
  testEnvironment: 'node',

  // Diretórios principais do projeto
  roots: ['<rootDir>/tests', '<rootDir>/src'],

  // Aliases para imports
  moduleNameMapper: {
    '^@api/(.*)$': '<rootDir>/src/api/$1',
    '^@controllers/(.*)$': '<rootDir>/src/controllers/$1',
    '^@routes/(.*)$': '<rootDir>/src/routes/$1',
  },

  // Coleta cobertura de todos os arquivos JS dentro de src
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/views/**', // ignora apenas as views
  ],

  // Diretório de saída dos relatórios de cobertura
  coverageDirectory: 'coverage',

  // Exige cobertura mínima
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90,
    },
  },

  // Relatórios detalhados
  coverageReporters: ['text', 'lcov', 'html'],

  // Ignora pastas desnecessárias
  testPathIgnorePatterns: ['/node_modules/', '/coverage/'],

  // Limpa mocks automaticamente
  clearMocks: true,

  // Tempo máximo por teste (10s)
  testTimeout: 10000,

  // Padrões para localizar os testes
  testMatch: [
    '**/tests/unit/**/*.test.js',
    '**/tests/integration/**/*.test.js',
    '**/tests/acceptance/**/*.test.js'
  ],
};
