import { useState } from 'react';
import { Routes, Route } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import useGoogleSignIn from './useGoogleSignIn';

function Harness() {
  const [error, setError] = useState(null);
  useGoogleSignIn(setError);
  return <p data-cy="error">{error ?? 'none'}</p>;
}

function TestApp() {
  return (
    <GoogleOAuthProvider clientId="test-client-id">
      <Routes>
        <Route path="/" element={<Harness />} />
        <Route path="/account" element={<p>Account page</p>} />
      </Routes>
    </GoogleOAuthProvider>
  );
}

function mountWithFakeGoogle() {
  // не вантажимо справжній скрипт Google: підставляємо порожній
  cy.intercept('GET', 'https://accounts.google.com/gsi/client', {
    headers: { 'content-type': 'application/javascript' },
    body: '',
  });
  cy.window().then((win) => {
    // прибираємо налаштування з попереднього тесту
    delete win.__googleConfig;
    win.google = {
      accounts: {
        oauth2: {
          initTokenClient: (config) => {
            win.__googleConfig = config;
            return { requestAccessToken: () => {} };
          },
        },
      },
    };
  });
  cy.mount(<TestApp />);
  cy.window().its('__googleConfig').should('exist');
}

describe('useGoogleSignIn', () => {
  it('успішний вхід через Google веде в акаунт', () => {
    cy.intercept('POST', '**/auth/google', {
      statusCode: 200,
      body: { id: 1, name: 'Iryna' },
    }).as('google');
    mountWithFakeGoogle();
    cy.window().then((win) => {
      win.__googleConfig.callback({ access_token: 'token-123' });
    });
    cy.wait('@google')
      .its('request.body')
      .should('deep.equal', { accessToken: 'token-123' });
    cy.contains('Account page').should('be.visible');
  });

  it('помилка сервера показується через setError', () => {
    cy.intercept('POST', '**/auth/google', {
      statusCode: 401,
      body: { message: 'Bad token' },
    });
    mountWithFakeGoogle();
    cy.window().then((win) => {
      win.__googleConfig.callback({ access_token: 'bad' });
    });
    cy.get('[data-cy=error]').should('have.text', 'Bad token');
  });

  it('відмова користувача показує "Google login failed"', () => {
    mountWithFakeGoogle();
    cy.window().then((win) => {
      win.__googleConfig.callback({ error: 'access_denied' });
    });
    cy.get('[data-cy=error]').should('have.text', 'Google login failed');
  });
});
