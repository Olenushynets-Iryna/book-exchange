describe('Реєстрація', () => {
  it('створює акаунт і переходить в кабінет', () => {
    cy.visit('/signup');
    cy.get('input[name="name"]').type('Olena');
    cy.get('input[name="surname"]').type('Newuser');
    cy.get('input[name="birthDate"]').type('2000-05-05');
    cy.get('input[name="email"]').type('new@test.com');
    cy.get('input[name="password"]').type('Secret123');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/account');
  });

  it('не дозволяє зареєструвати зайнятий email', () => {
    cy.visit('/signup');
    cy.get('input[name="name"]').type('Olena');
    cy.get('input[name="surname"]').type('Newuser');
    cy.get('input[name="birthDate"]').type('2000-05-05');
    cy.get('input[name="email"]').type('seller@test.com');
    cy.get('input[name="password"]').type('Secret123');
    cy.get('button[type="submit"]').click();

    cy.contains('A user with this email already exists').should('be.visible');
    cy.url().should('include', '/signup');
  });
});

describe('Вхід і вихід', () => {
  it('входить із правильними даними', () => {
    cy.visit('/login');
    cy.get('input[type="email"]').type('buyer@test.com');
    cy.get('input[type="password"]').type('Test1234');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/account');
  });

  it('невірний пароль показує помилку', () => {
    cy.visit('/login');
    cy.get('input[type="email"]').type('buyer@test.com');
    cy.get('input[type="password"]').type('wrong-password');
    cy.get('button[type="submit"]').click();

    cy.contains('Invalid email or password').should('be.visible');
    cy.url().should('include', '/login');
  });

  it('виходить з акаунта', () => {
    cy.login();
    cy.visit('/');
    cy.contains('Logout').click();

    cy.contains('Login').should('be.visible');
    cy.contains('Logout').should('not.exist');
  });
});

describe('Захист сторінок', () => {
  it('кабінет без входу веде на сторінку входу', () => {
    cy.visit('/account');
    cy.url().should('include', '/login');
  });

  it('неіснуюча адреса показує сторінку 404', () => {
    cy.visit('/this-page-does-not-exist');
    cy.contains('Page not found').should('be.visible');
  });
});
