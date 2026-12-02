import AccountSidebar from './AccountSidebar';

describe('AccountSidebar', () => {
  it('показує ім’я користувача і три пункти меню', () => {
    cy.mount(<AccountSidebar />, { user: { id: 1, name: 'Iryna' } });
    cy.contains('Iryna').should('be.visible');
    cy.contains('a', 'Settings').should(
      'have.attr',
      'href',
      '/account/settings',
    );
    cy.contains('a', 'Announcement').should(
      'have.attr',
      'href',
      '/account/announcements',
    );
    cy.contains('a', 'Orders').should('have.attr', 'href', '/account/orders');
  });

  it('без аватара показує іконку, а не картинку', () => {
    cy.mount(<AccountSidebar />, { user: { id: 1, name: 'Iryna' } });
    cy.contains('Iryna').should('be.visible');
    cy.get('img').should('not.exist');
  });

  it('з аватаром показує картинку', () => {
    cy.mount(<AccountSidebar />, {
      user: { id: 1, name: 'Iryna', avatar: '/uploads/a.png' },
    });
    cy.get('img')
      .should('have.attr', 'alt', 'Iryna')
      .and('have.attr', 'src')
      .and('include', '/uploads/a.png');
  });

  it('підсвічує активний пункт (aria-current)', () => {
    cy.mount(<AccountSidebar />, {
      route: '/account/orders',
      user: { id: 1, name: 'Iryna' },
    });
    cy.contains('a', 'Orders').should('have.attr', 'aria-current', 'page');
    cy.contains('a', 'Settings').should('not.have.attr', 'aria-current');
  });

  it('логотип веде на головну', () => {
    cy.mount(<AccountSidebar />, { user: { id: 1, name: 'Iryna' } });
    cy.get('a[aria-label="Home"]').should('have.attr', 'href', '/');
  });
});
