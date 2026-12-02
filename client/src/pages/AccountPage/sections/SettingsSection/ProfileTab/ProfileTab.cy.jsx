import { Routes, Route } from 'react-router';
import ProfileTab from './ProfileTab';
import ProtectedRoute from '../../../../../components/ProtectedRoute/ProtectedRoute';

const user = {
  id: 1,
  name: 'Iryna',
  surname: 'Olenushynets',
  birthDate: '2005-01-01',
  email: 'iryna@example.com',
  address: 'Kyiv',
};

function TestApp() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<ProfileTab />} />
      </Route>
    </Routes>
  );
}

function mountProfile() {
  cy.mount(<TestApp />, { route: '/profile', user });
}

const pngFile = {
  contents: Cypress.Buffer.from('fake image'),
  fileName: 'avatar.png',
  mimeType: 'image/png',
};

describe('ProfileTab', () => {
  it('підставляє дані користувача у форму', () => {
    mountProfile();
    cy.get('input[name="name"]').should('have.value', 'Iryna');
    cy.get('input[name="surname"]').should('have.value', 'Olenushynets');
    cy.get('input[name="birthDate"]').should('have.value', '2005-01-01');
    cy.get('input[name="email"]').should('have.value', 'iryna@example.com');
    cy.get('input[name="address"]').should('have.value', 'Kyiv');
  });

  it('показує блок прогресу зі статистикою', () => {
    mountProfile();
    cy.contains('Your progress').should('be.visible');
    cy.contains('5 Books').should('be.visible');
    cy.contains('12 Stars').should('be.visible');
    cy.contains('3 Trades').should('be.visible');
  });

  it('збереження відправляє зміни і показує "Data saved"', () => {
    cy.intercept('PATCH', '**/me', {
      statusCode: 200,
      body: { ...user, name: 'Ira' },
    }).as('update');
    mountProfile();
    cy.get('input[name="name"]').clear().type('Ira');
    cy.get('button[type="submit"]').click();
    cy.wait('@update').its('request.body').should('include', { name: 'Ira' });
    cy.contains('Data saved').should('be.visible');
  });

  it('зайнятий email показує помилку', () => {
    cy.intercept('PATCH', '**/me', { statusCode: 409, body: {} });
    mountProfile();
    cy.get('button[type="submit"]').click();
    cy.contains('This email is already in use').should('be.visible');
  });

  it('некоректні дані показують помилку', () => {
    cy.intercept('PATCH', '**/me', { statusCode: 400, body: {} });
    mountProfile();
    cy.get('button[type="submit"]').click();
    cy.contains('Please check the entered data').should('be.visible');
  });

  it('редагування ховає повідомлення про успіх', () => {
    cy.intercept('PATCH', '**/me', { statusCode: 200, body: user });
    mountProfile();
    cy.get('button[type="submit"]').click();
    cy.contains('Data saved').should('be.visible');
    cy.get('input[name="address"]').type('1');
    cy.contains('Data saved').should('not.exist');
  });

  it('завантаження аватара відправляє файл на сервер', () => {
    cy.intercept('POST', '**/me/avatar', {
      statusCode: 200,
      body: { ...user, avatar: '/uploads/new.png' },
    }).as('avatar');
    mountProfile();
    cy.get('input[type="file"]').selectFile(pngFile, { force: true });
    cy.wait('@avatar');
  });

  it('занадто великий аватар показує помилку', () => {
    cy.intercept('POST', '**/me/avatar', { statusCode: 413, body: {} });
    mountProfile();
    cy.get('input[type="file"]').selectFile(pngFile, { force: true });
    cy.contains('The file is too large (maximum 2 MB).').should('be.visible');
  });
});
