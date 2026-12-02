import Button from './Button';

describe('Button', () => {
  it('показує текст', () => {
    cy.mount(<Button>Save</Button>);
    cy.contains('button', 'Save').should('be.visible');
  });

  it('за замовчуванням має type="button"', () => {
    cy.mount(<Button>Save</Button>);
    cy.get('button').should('have.attr', 'type', 'button');
  });

  it('приймає type="submit"', () => {
    cy.mount(<Button type="submit">Send</Button>);
    cy.get('button').should('have.attr', 'type', 'submit');
  });

  it('викликає onClick після кліку', () => {
    const onClick = cy.stub().as('onClick');
    cy.mount(<Button onClick={onClick}>Click</Button>);
    cy.get('button').click();
    cy.get('@onClick').should('have.been.calledOnce');
  });

  it('показує іконку, якщо передано icon', () => {
    cy.mount(<Button icon="/icon.svg">Google</Button>);
    cy.get('button img').should('have.attr', 'src', '/icon.svg');
  });

  it('не показує іконку, якщо icon не передано', () => {
    cy.mount(<Button>Plain</Button>);
    cy.get('button img').should('not.exist');
  });
});
