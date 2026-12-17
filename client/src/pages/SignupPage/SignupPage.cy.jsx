import { Routes, Route } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import SignupPage from './SignupPage';

function TestApp() {
  return (
    <GoogleOAuthProvider clientId="test-client-id">
      <Routes>
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/account" element={<p>Account page</p>} />
      </Routes>
    </GoogleOAuthProvider>
  );
}

function fillForm() {
  cy.get('input[name="name"]').type('Iryna');
  cy.get('input[name="surname"]').type('Olenushynets');
  cy.get('input[name="birthDate"]').type('2005-01-01');
  cy.get('input[name="email"]').type('iryna@example.com');
  cy.get('input[name="password"]').type('secret123');
  cy.get('button[type="submit"]').click();
}

describe('SignupPage', () => {
  it('показує всі поля реєстрації', () => {
    cy.mount(<TestApp />, { route: '/signup' });
    cy.get('h1').should('have.text', 'Sign Up');
    cy.get('input[name="name"]').should('be.visible');
    cy.get('input[name="surname"]').should('be.visible');
    cy.get('input[name="birthDate"]').should('be.visible');
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.contains('Create your Account').should('be.visible');
  });

  it('успішна реєстрація: register, login і перехід в акаунт', () => {
    cy.intercept('POST', '**/register', { statusCode: 201, body: {} }).as(
      'register',
    );
    cy.intercept('POST', '**/login', {
      statusCode: 200,
      body: { id: 1, name: 'Iryna' },
    }).as('login');
    cy.mount(<TestApp />, { route: '/signup' });
    fillForm();
    cy.wait('@register')
      .its('request.body')
      .should('include', { name: 'Iryna', email: 'iryna@example.com' });
    cy.wait('@login');
    cy.contains('Account page').should('be.visible');
  });

  it('зайнятий email показує помилку', () => {
    cy.intercept('POST', '**/register', { statusCode: 409, body: {} });
    cy.mount(<TestApp />, { route: '/signup' });
    fillForm();
    cy.contains('A user with this email already exists').should('be.visible');
  });

  it('некоректні дані показують помилку', () => {
    cy.intercept('POST', '**/register', { statusCode: 400, body: {} });
    cy.mount(<TestApp />, { route: '/signup' });
    fillForm();
    cy.contains('Please check the entered data').should('be.visible');
  });

  it('помилка сервера показує код', () => {
    cy.intercept('POST', '**/register', { statusCode: 500, body: {} });
    cy.mount(<TestApp />, { route: '/signup' });
    fillForm();
    cy.contains('Server error: 500').should('be.visible');
  });
});
