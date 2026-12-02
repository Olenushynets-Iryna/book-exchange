import { Routes, Route } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import LoginPage from './LoginPage';

function TestApp() {
  return (
    <GoogleOAuthProvider clientId="test-client-id">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<p>Signup page</p>} />
        <Route path="/account" element={<p>Account page</p>} />
      </Routes>
    </GoogleOAuthProvider>
  );
}

function fillAndSubmit() {
  cy.get('input[type="email"]').type('iryna@example.com');
  cy.get('input[type="password"]').type('secret123');
  cy.get('button[type="submit"]').click();
}

describe('LoginPage', () => {
  it('показує форму входу', () => {
    cy.mount(<TestApp />, { route: '/login' });
    cy.get('h1').should('have.text', 'Login');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.contains('button', 'Continue with Google').should('be.visible');
  });

  it('посилання Signup веде на реєстрацію', () => {
    cy.mount(<TestApp />, { route: '/login' });
    cy.contains('a', 'Signup').click();
    cy.contains('Signup page').should('be.visible');
  });

  it('успішний вхід відправляє дані та переходить в акаунт', () => {
    cy.intercept('POST', '**/login', {
      statusCode: 200,
      body: { id: 1, name: 'Iryna' },
    }).as('login');
    cy.mount(<TestApp />, { route: '/login' });
    fillAndSubmit();
    cy.wait('@login').its('request.body').should('deep.equal', {
      email: 'iryna@example.com',
      password: 'secret123',
    });
    cy.contains('Account page').should('be.visible');
  });

  it('невірний пароль показує помилку', () => {
    cy.intercept('POST', '**/login', { statusCode: 401, body: {} });
    cy.mount(<TestApp />, { route: '/login' });
    fillAndSubmit();
    cy.contains('Invalid email or password').should('be.visible');
    cy.contains('Account page').should('not.exist');
  });

  it('помилка сервера показує код', () => {
    cy.intercept('POST', '**/login', { statusCode: 500, body: {} });
    cy.mount(<TestApp />, { route: '/login' });
    fillAndSubmit();
    cy.contains('Server error: 500').should('be.visible');
  });
});
