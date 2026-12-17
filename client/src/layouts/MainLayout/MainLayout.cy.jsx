import MainLayout from './MainLayout';

describe('MainLayout', () => {
  it('показує шапку, вміст і футер', () => {
    cy.mount(
      <MainLayout>
        <p>Page content</p>
      </MainLayout>,
    );
    cy.get('header').should('exist');
    cy.contains('p', 'Page content').should('be.visible');
    cy.contains('All rights reserved.').should('be.visible');
  });
});
