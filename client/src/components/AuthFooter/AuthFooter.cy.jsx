import AuthFooter from './AuthFooter';

describe('AuthFooter', () => {
  it('показує копірайт і посилання на політику', () => {
    cy.mount(<AuthFooter />);
    cy.contains('© 2026 Book Exchange for Charity').should('be.visible');
    cy.contains('a', 'Privacy policy').should('be.visible');
  });
});
