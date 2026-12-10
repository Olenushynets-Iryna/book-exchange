import Input from './Input';

describe('Input', () => {
  it('за замовчуванням це текстове поле', () => {
    cy.mount(<Input placeholder="Name" />);
    cy.get('input').should('have.attr', 'type', 'text');
    cy.get('input').should('have.attr', 'placeholder', 'Name');
  });

  it('дозволяє вводити текст', () => {
    cy.mount(<Input placeholder="Name" />);
    cy.get('input').type('Iryna').should('have.value', 'Iryna');
  });

  it('для не-пароля не показує кнопку "око"', () => {
    cy.mount(<Input type="email" />);
    cy.get('button').should('not.exist');
  });

  describe('поле пароля', () => {
    it('спочатку приховує пароль', () => {
      cy.mount(<Input type="password" />);
      cy.get('input').should('have.attr', 'type', 'password');
      cy.get('button').should('have.attr', 'aria-label', 'Show password');
    });

    it('показує пароль після кліку на око', () => {
      cy.mount(<Input type="password" />);
      cy.get('button').click();
      cy.get('input').should('have.attr', 'type', 'text');
      cy.get('button').should('have.attr', 'aria-label', 'Hide password');
    });

    it('ховає пароль після другого кліку', () => {
      cy.mount(<Input type="password" />);
      cy.get('button').click().click();
      cy.get('input').should('have.attr', 'type', 'password');
    });
  });
});
