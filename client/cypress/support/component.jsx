import './commands';
import '@cypress/code-coverage/support';
import { mount } from 'cypress/react';
import { MemoryRouter } from 'react-router';
import i18n from '../../src/i18n';
import AuthProvider from '../../src/context/AuthProvider';

Cypress.Commands.add('mount', (component, options = {}) => {
  const { route = '/', user = null, ...mountOptions } = options;
  i18n.changeLanguage('en');
  if (user) {
    cy.intercept('GET', '**/me', { statusCode: 200, body: user }).as('me');
  } else {
    cy.intercept('GET', '**/me', {
      statusCode: 401,
      body: { message: 'Not logged in' },
    }).as('me');
  }
  return mount(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>{component}</AuthProvider>
    </MemoryRouter>,
    mountOptions,
  );
});
