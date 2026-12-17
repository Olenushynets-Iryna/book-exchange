import AuthLayout from './AuthLayout';

describe('AuthLayout', () => {
  it('показує шапку, вміст і футер для сторінок входу', () => {
    cy.mount(
      <AuthLayout>
        <p>Form here</p>
      </AuthLayout>,
    );
    cy.get('a[aria-label="Home"]').should('exist');
    cy.contains('p', 'Form here').should('be.visible');
    cy.contains('© 2026 Book Exchange for Charity').should('be.visible');
  });
});
