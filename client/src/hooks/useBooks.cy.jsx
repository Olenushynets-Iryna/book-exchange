import { useState } from 'react';
import useBooks from './useBooks';

function Harness() {
  const { books, isLoading, error } = useBooks();
  return (
    <div>
      <p data-cy="loading">{String(isLoading)}</p>
      <p data-cy="titles">{books.map((book) => book.title).join(',')}</p>
      <p data-cy="error">{error ?? 'none'}</p>
    </div>
  );
}

function HideHarness() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(false)}>hide</button>
      {show ? <Harness /> : <p>hidden</p>}
    </div>
  );
}

describe('useBooks', () => {
  it('завантажує список книг', () => {
    cy.intercept('GET', '**/books', [
      { id: 1, title: 'Dune' },
      { id: 2, title: 'It' },
    ]);
    cy.mount(<Harness />);
    cy.get('[data-cy=loading]').should('have.text', 'false');
    cy.get('[data-cy=titles]').should('have.text', 'Dune,It');
  });

  it('спочатку isLoading=true', () => {
    cy.intercept('GET', '**/books', { delay: 500, body: [] });
    cy.mount(<Harness />);
    cy.get('[data-cy=loading]').should('have.text', 'true');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('помилка сервера дає error і вимикає loading', () => {
    cy.intercept('GET', '**/books', { statusCode: 500, body: {} });
    cy.mount(<Harness />);
    cy.get('[data-cy=error]').should('have.text', 'Server error: 500');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('при розмонтуванні скасовує запит без помилок', () => {
    cy.intercept('GET', '**/books', { delay: 800, body: [] });
    cy.mount(<HideHarness />);
    cy.contains('button', 'hide').click();
    cy.contains('hidden').should('be.visible');
  });
});
