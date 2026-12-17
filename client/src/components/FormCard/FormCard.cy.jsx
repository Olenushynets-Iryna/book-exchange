import FormCard from './FormCard';

describe('FormCard', () => {
  it('показує заголовок і вміст', () => {
    cy.mount(
      <FormCard title="Change password">
        <p>Inside the card</p>
      </FormCard>,
    );
    cy.get('h1').should('have.text', 'Change password');
    cy.contains('p', 'Inside the card').should('be.visible');
  });
});
