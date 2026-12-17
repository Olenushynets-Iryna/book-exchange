import { Routes, Route } from 'react-router';
import AnnouncementsSection from './AnnouncementsSection';
import ProtectedRoute from '../../../../components/ProtectedRoute/ProtectedRoute';

const user = { id: 1, name: 'Iryna' };

const books = [
  { id: 3, title: 'Sherlock Holmes', price: 650, image: null },
  { id: 4, title: 'Five little pigs', price: 350, image: null },
];

function TestApp() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/announcements" element={<AnnouncementsSection />} />
      </Route>
    </Routes>
  );
}

function mountSection() {
  cy.mount(<TestApp />, { route: '/announcements', user });
}

describe('AnnouncementsSection', () => {
  it('показує оголошення користувача', () => {
    cy.intercept('GET', '**/books*', books);
    mountSection();
    cy.contains('Sherlock Holmes').should('be.visible');
    cy.contains('Five little pigs').should('be.visible');
  });

  it('має посилання Edit для кожної книги', () => {
    cy.intercept('GET', '**/books*', books);
    mountSection();
    cy.get('a')
      .filter(':contains("Edit")')
      .first()
      .should('have.attr', 'href', '/account/announcements/3/edit');
  });

  it('має кнопку додавання нової книги', () => {
    cy.intercept('GET', '**/books*', books);
    mountSection();
    cy.get('a[aria-label="Add a book"]').should(
      'have.attr',
      'href',
      '/account/announcements/new',
    );
  });

  it('якщо оголошень нема, показує повідомлення', () => {
    cy.intercept('GET', '**/books*', []);
    mountSection();
    cy.contains('You have no announcements yet').should('be.visible');
  });

  it('при помилці сервера показує повідомлення', () => {
    cy.intercept('GET', '**/books*', { statusCode: 500, body: {} });
    mountSection();
    cy.contains('Could not load announcements: Server error: 500').should(
      'be.visible',
    );
  });

  it('під час завантаження показує Loading', () => {
    cy.intercept('GET', '**/books*', { delay: 800, body: books });
    mountSection();
    cy.contains('Loading...').should('be.visible');
    cy.contains('Sherlock Holmes').should('be.visible');
  });
});
