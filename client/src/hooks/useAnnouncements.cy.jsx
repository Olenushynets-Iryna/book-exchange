import useAnnouncements from './useAnnouncements';
import useAuth from './useAuth';

function Harness() {
  const { announcements, isLoading, error } = useAnnouncements();
  return (
    <div>
      <p data-cy="loading">{String(isLoading)}</p>
      <p data-cy="titles">{announcements.map((b) => b.title).join(',')}</p>
      <p data-cy="error">{error ?? 'none'}</p>
    </div>
  );
}

// useAnnouncements читає user.id, тому рендеримо його лише коли користувач завантажений
function Gate({ children }) {
  const { user } = useAuth();
  return user ? children : <p>waiting</p>;
}

function mountHook() {
  cy.mount(
    <Gate>
      <Harness />
    </Gate>,
    { user: { id: 1, name: 'Iryna' } },
  );
}

describe('useAnnouncements', () => {
  it('завантажує книги поточного користувача', () => {
    cy.intercept('GET', '**/books*', [{ id: 1, title: 'Dune' }]).as('books');
    mountHook();
    cy.wait('@books').its('request.url').should('include', 'userId=1');
    cy.get('[data-cy=titles]').should('have.text', 'Dune');
  });

  it('повертає порожній список, якщо даних ще нема або помилка', () => {
    cy.intercept('GET', '**/books*', { statusCode: 500, body: {} });
    mountHook();
    cy.get('[data-cy=error]').should('have.text', 'Server error: 500');
    cy.get('[data-cy=titles]').should('have.text', '');
  });
});
