import { Component } from 'react';
import { mount } from 'cypress/react';
import useAuth from './useAuth';

class ErrorCatcher extends Component {
  state = { message: null };

  static getDerivedStateFromError(error) {
    return { message: error.message };
  }

  render() {
    if (this.state.message) {
      return <p data-cy="error">{this.state.message}</p>;
    }
    return this.props.children;
  }
}

function Consumer() {
  useAuth();
  return <p>ok</p>;
}

describe('useAuth', () => {
  it('поза AuthProvider кидає зрозумілу помилку', () => {
    Cypress.on('uncaught:exception', () => false);
    mount(
      <ErrorCatcher>
        <Consumer />
      </ErrorCatcher>,
    );
    cy.get('[data-cy=error]').should('contain', 'AuthProvider');
  });

  it('всередині AuthProvider працює', () => {
    cy.mount(<Consumer />);
    cy.contains('ok').should('be.visible');
  });
});
