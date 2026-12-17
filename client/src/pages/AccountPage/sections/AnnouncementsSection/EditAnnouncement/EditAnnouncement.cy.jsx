import { Routes, Route } from 'react-router';
import EditAnnouncement from './EditAnnouncement';
import ProtectedRoute from '../../../../../components/ProtectedRoute/ProtectedRoute';

const user = { id: 1, name: 'Iryna' };

const book = {
  id: 3,
  userId: 1,
  title: 'Sherlock Holmes',
  author: 'Arthur Conan Doyle',
  genre: 'Mystery',
  price: 650,
  fundraiser: 'Azov',
  plot: 'A detective story',
  image: null,
  user: { name: 'Iryna' },
};

function TestApp() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/edit/:id" element={<EditAnnouncement />} />
      </Route>
    </Routes>
  );
}

function mountEdit() {
  cy.mount(<TestApp />, { route: '/edit/3', user });
}

describe('EditAnnouncement', () => {
  it('для власника показує форму редагування з даними книги', () => {
    cy.intercept('GET', '**/books/3*', book);
    mountEdit();
    cy.get('h1').should('have.text', 'Edit announcement');
    cy.get('input[name="title"]').should('have.value', 'Sherlock Holmes');
  });

  it('для чужої книги показує повідомлення', () => {
    cy.intercept('GET', '**/books/3*', { ...book, userId: 99 });
    mountEdit();
    cy.contains('You can edit only your own announcements.').should(
      'be.visible',
    );
    cy.get('form').should('not.exist');
  });

  it('якщо книги нема, показує помилку', () => {
    cy.intercept('GET', '**/books/3*', { statusCode: 404, body: {} });
    mountEdit();
    cy.contains('Book not found').should('be.visible');
  });

  it('під час завантаження показує Loading', () => {
    cy.intercept('GET', '**/books/3*', { delay: 800, body: book });
    mountEdit();
    cy.contains('Loading...').should('be.visible');
    cy.get('h1').should('have.text', 'Edit announcement');
  });
});
