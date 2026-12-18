/* eslint-disable no-undef */
/* ...existing code... */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  testMatch: ['**/?(*.)+(test).[jt]s?(x)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx,js,jsx}',
    '!src/**/*.d.ts',
    '!src/**/__mocks__/**',
    // UI sin lógica propia (se prueba en e2e con Cypress): componentes, páginas, layouts y providers.
    '!src/**/*.tsx',
    // Datos y configuración puros: constantes, textos, temas y re-exports.
    '!src/utils/constants/{Query,MenuItems,homepage.constants,Books.data,theme.enum}.ts',
    '!src/app/changelog/constants/**',
    '!src/styles/**',
    '!src/app/theme.ts',
    '!src/locales/**',
    '!src/lib/i18n/defineMessages.ts',
    '!src/hooks/useTranslation.ts',
    '!src/setupTests.ts',
  ],
  coverageReporters: ['html', 'lcov', 'text', 'cobertura'],
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: 'coverage',
        outputName: 'test-report.xml',
      },
    ],
  ],
  testPathIgnorePatterns: [
    '<rootDir>/.nvm/',
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/.git/',
  ],
  modulePathIgnorePatterns: [
    '<rootDir>/.nvm/',
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/.git/',
  ],
  moduleNameMapper: {
    '^@/app/components/atoms/BookCardCompact(\\.(ts|tsx|js|jsx))?$':
      '<rootDir>/__mocks__/BookCardCompact.js',
    '^server-only$': '<rootDir>/__mocks__/serverOnlyMock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^next/font/google$': '<rootDir>/__mocks__/nextFontGoogleMock.js',
    '^next/image$': '<rootDir>/__mocks__/next-image-mock.js',
    '^@auth0/nextjs-auth0$': '<rootDir>/__mocks__/auth0Mock.js',
    '^@auth0/nextjs-auth0/server$': '<rootDir>/__mocks__/auth0Mock.js',
  },
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
        },
      },
    ],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  transformIgnorePatterns: ['/node_modules/(?!(@auth0/nextjs-auth0)/)'],
};
/* ...existing code... */
