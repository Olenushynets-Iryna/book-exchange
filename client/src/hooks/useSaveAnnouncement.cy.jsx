import { useState } from 'react';
import useSaveAnnouncement from './useSaveAnnouncement';

const form = { title: 'Dune', author: 'Frank Herbert', price: '300' };

function Harness() {
  const { save, isSubmitting, error } = useSaveAnnouncement();
  const [result, setResult] = useState('none');

  const run = (photo, bookId) => async () => {
    const saved = await save(form, photo, bookId);
    setResult(saved ? `saved ${saved.id}` : 'null');
  };

  const photo = new File(['x'], 'cover.png', { type: 'image/png' });

  return (
    <div>
      <button onClick={run(null, undefined)}>create</button>
      <button onClick={run(photo, undefined)}>create with photo</button>
      <button onClick={run(null, 3)}>edit</button>
      <p data-cy="result">{result}</p>
      <p data-cy="error">{error ?? 'none'}</p>
      <p data-cy="submitting">{String(isSubmitting)}</p>
    </div>
  );
}

describe('useSaveAnnouncement', () => {
  it('без bookId створює книгу (POST /books)', () => {
    cy.intercept('POST', '**/books', { statusCode: 201, body: { id: 9 } }).as(
      'create',
    );
    cy.mount(<Harness />);
    cy.contains('button', /^create$/).click();
    cy.wait('@create');
    cy.get('[data-cy=result]').should('have.text', 'saved 9');
    cy.get('[data-cy=submitting]').should('have.text', 'false');
  });

  it('з фото відправляє запит як multipart', () => {
    cy.intercept('POST', '**/books', { statusCode: 201, body: { id: 9 } }).as(
      'create',
    );
    cy.mount(<Harness />);
    cy.contains('button', 'create with photo').click();
    cy.wait('@create')
      .its('request.headers')
      .its('content-type')
      .should('include', 'multipart/form-data');
  });

  it('з bookId редагує книгу (PATCH /books/3)', () => {
    cy.intercept('PATCH', '**/books/3', {
      statusCode: 200,
      body: { id: 3 },
    }).as('update');
    cy.mount(<Harness />);
    cy.contains('button', 'edit').click();
    cy.wait('@update');
    cy.get('[data-cy=result]').should('have.text', 'saved 3');
  });

  it('403: чужа книга', () => {
    cy.intercept('PATCH', '**/books/3', { statusCode: 403, body: {} });
    cy.mount(<Harness />);
    cy.contains('button', 'edit').click();
    cy.get('[data-cy=error]').should(
      'have.text',
      'You can edit only your own books.',
    );
    cy.get('[data-cy=result]').should('have.text', 'null');
  });

  it('409: книга вже замовлена', () => {
    cy.intercept('PATCH', '**/books/3', { statusCode: 409, body: {} });
    cy.mount(<Harness />);
    cy.contains('button', 'edit').click();
    cy.get('[data-cy=error]').should(
      'have.text',
      'This book is already ordered and cannot be edited.',
    );
  });

  it('500: помилка сервера', () => {
    cy.intercept('POST', '**/books', { statusCode: 500, body: {} });
    cy.mount(<Harness />);
    cy.contains('button', /^create$/).click();
    cy.get('[data-cy=error]').should('have.text', 'Server error: 500');
  });
});
