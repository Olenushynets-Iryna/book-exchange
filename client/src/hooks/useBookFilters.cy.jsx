import { useLocation } from 'react-router';
import useBookFilters from './useBookFilters';

function Harness() {
  const { filters, hasFilters, setFilters, resetFilters } = useBookFilters();
  const location = useLocation();
  return (
    <div>
      <p data-cy="filters">{JSON.stringify(filters)}</p>
      <p data-cy="has">{String(hasFilters)}</p>
      <p data-cy="search">{location.search}</p>
      <button onClick={() => setFilters({ genre: 'Fantasy' })}>set</button>
      <button onClick={() => setFilters({ genre: '' })}>clear genre</button>
      <button onClick={resetFilters}>reset</button>
    </div>
  );
}

describe('useBookFilters', () => {
  it('без параметрів у URL всі фільтри порожні', () => {
    cy.mount(<Harness />);
    cy.get('[data-cy=filters]').should(
      'have.text',
      '{"q":"","genre":"","fundraiser":"","minPrice":"","maxPrice":""}',
    );
    cy.get('[data-cy=has]').should('have.text', 'false');
  });

  it('читає фільтри з URL', () => {
    cy.mount(<Harness />, { route: '/?q=dune&genre=Fantasy&minPrice=10' });
    cy.get('[data-cy=filters]')
      .should('contain', '"q":"dune"')
      .and('contain', '"genre":"Fantasy"')
      .and('contain', '"minPrice":"10"');
    cy.get('[data-cy=has]').should('have.text', 'true');
  });

  it('setFilters додає параметр в URL', () => {
    cy.mount(<Harness />);
    cy.contains('button', 'set').click();
    cy.get('[data-cy=search]').should('have.text', '?genre=Fantasy');
    cy.get('[data-cy=has]').should('have.text', 'true');
  });

  it('setFilters з порожнім значенням прибирає параметр', () => {
    cy.mount(<Harness />, { route: '/?genre=Fantasy&q=dune' });
    cy.contains('button', 'clear genre').click();
    cy.get('[data-cy=search]').should('have.text', '?q=dune');
  });

  it('resetFilters очищає URL', () => {
    cy.mount(<Harness />, { route: '/?genre=Fantasy&q=dune' });
    cy.contains('button', 'reset').click();
    cy.get('[data-cy=search]').should('have.text', '');
    cy.get('[data-cy=has]').should('have.text', 'false');
  });
});
