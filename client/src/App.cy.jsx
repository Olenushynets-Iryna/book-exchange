import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App';

function mountApp(route, options = {}) {
  cy.mount(
    <GoogleOAuthProvider clientId="test-client-id">
      <App />
    </GoogleOAuthProvider>,
    { route, ...options },
  );
}

const user = { id: 1, name: 'Iryna', email: 'iryna@example.com' };

describe('App (маршрути)', () => {
  it('/ показує головну зі списком книг', () => {
    cy.intercept('GET', '**/books*', [
      { id: 1, title: 'Sherlock Holmes', price: 650, image: null },
    ]);
    mountApp('/');
    cy.contains('Sherlock Holmes').should('be.visible');
  });

  it('невідомий шлях показує 404', () => {
    mountApp('/no-such-page');
    cy.contains('Page not found').should('be.visible');
  });

  it('/login показує сторінку входу', () => {
    mountApp('/login');
    cy.get('h1').should('have.text', 'Login');
  });

  it('/signup показує сторінку реєстрації', () => {
    mountApp('/signup');
    cy.get('h1').should('have.text', 'Sign Up');
  });

  it('гість на /account перенаправляється на логін', () => {
    mountApp('/account');
    cy.get('h1').should('have.text', 'Login');
  });

  it('користувач на /account потрапляє в оголошення', () => {
    cy.intercept('GET', '**/books*', []);
    mountApp('/account', { user });
    cy.contains('You have no announcements yet').should('be.visible');
  });

  it('/account/settings перенаправляє на профіль', () => {
    mountApp('/account/settings', { user });
    cy.contains('Change the data').should('be.visible');
  });

  it('/account/settings/security показує зміну пароля', () => {
    mountApp('/account/settings/security', { user });
    cy.contains('Change password').should('be.visible');
  });

  it('/account/settings/notifications показує сповіщення', () => {
    mountApp('/account/settings/notifications', { user });
    cy.contains('Get notified about a new order').should('be.visible');
  });

  it('/account/announcements/new показує форму нової книги', () => {
    mountApp('/account/announcements/new', { user });
    cy.contains('About the book').should('be.visible');
  });

  it('/account/orders показує замовлення', () => {
    cy.intercept('GET', '**/orders*', []);
    mountApp('/account/orders', { user });
    cy.contains('h2', 'Active').should('be.visible');
  });
});
