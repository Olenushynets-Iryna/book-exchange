import Footer from './Footer';

describe('Footer', () => {
  beforeEach(() => {
    cy.mount(<Footer />);
  });

  it('показує слоган і копірайт', () => {
    cy.contains('Exchange a book. Do a good deed.').should('be.visible');
    cy.contains('All rights reserved.').should('be.visible');
  });

  it('має email для зв’язку', () => {
    cy.contains('a', 'hello@bookexchange.example').should(
      'have.attr',
      'href',
      'mailto:hello@bookexchange.example',
    );
  });

  it('соцмережі відкриваються в новій вкладці', () => {
    cy.contains('a', 'Instagram').should('have.attr', 'target', '_blank');
    cy.contains('a', 'Facebook').should('have.attr', 'target', '_blank');
  });

  it('має інформаційні посилання', () => {
    cy.contains('a', 'How it works').should('exist');
    cy.contains('a', 'Privacy policy').should('exist');
    cy.contains('a', 'Terms of use').should('exist');
  });
});
