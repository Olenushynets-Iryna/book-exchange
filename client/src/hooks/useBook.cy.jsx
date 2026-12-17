import { useState } from 'react';
import useBook from './useBook';

function Harness({ id }) {
  const { book, isLoading, error } = useBook(id);
  return (
    <div>
      <p data-cy="loading">{String(isLoading)}</p>
      <p data-cy="title">{book?.title ?? 'none'}</p>
      <p data-cy="error">{error ?? 'none'}</p>
    </div>
  );
}

function SwitchHarness() {
  const [id, setId] = useState('1');
  return (
    <div>
      <button onClick={() => setId('2')}>switch</button>
      <Harness id={id} />
    </div>
  );
}

function HideHarness() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(false)}>hide</button>
      {show ? <Harness id="1" /> : <p>hidden</p>}
    </div>
  );
}

describe('useBook', () => {
  it('завантажує книгу', () => {
    cy.intercept('GET', '**/books/1*', { id: 1, title: 'Dune' });
    cy.mount(<Harness id="1" />);
    cy.get('[data-cy=title]').should('have.text', 'Dune');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('404 дає "Book not found"', () => {
    cy.intercept('GET', '**/books/1*', { statusCode: 404, body: {} });
    cy.mount(<Harness id="1" />);
    cy.get('[data-cy=error]').should('have.text', 'Book not found');
  });

  it('інша помилка дає Server error', () => {
    cy.intercept('GET', '**/books/1*', { statusCode: 500, body: {} });
    cy.mount(<Harness id="1" />);
    cy.get('[data-cy=error]').should('have.text', 'Server error: 500');
  });

  it('при зміні id завантажує іншу книгу', () => {
    cy.intercept('GET', '**/books/1*', { id: 1, title: 'Dune' });
    cy.intercept('GET', '**/books/2*', { id: 2, title: 'It' });
    cy.mount(<SwitchHarness />);
    cy.get('[data-cy=title]').should('have.text', 'Dune');
    cy.contains('button', 'switch').click();
    cy.get('[data-cy=title]').should('have.text', 'It');
  });

  it('при розмонтуванні скасовує запит без помилок', () => {
    cy.intercept('GET', '**/books/1*', {
      delay: 800,
      body: { id: 1, title: 'Dune' },
    });
    cy.mount(<HideHarness />);
    cy.contains('button', 'hide').click();
    cy.contains('hidden').should('be.visible');
  });
});
