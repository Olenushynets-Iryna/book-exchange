import AuthCard from './AuthCard';

describe('AuthCard', () => {
  it('показує заголовок, форму та блок із зображенням', () => {
    cy.mount(
      <AuthCard title="Login" imageContent={<span>Left side</span>}>
        <button type="button">Go</button>
      </AuthCard>,
    );
    cy.get('h1').should('have.text', 'Login');
    cy.contains('span', 'Left side').should('be.visible');
    cy.contains('button', 'Go').should('be.visible');
  });
});
