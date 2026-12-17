import { useLocation } from 'react-router';
import SearchBar from './SearchBar';

function LocationDisplay() {
  const location = useLocation();
  return <p data-cy="search">{location.search}</p>;
}

describe('SearchBar', () => {
  it('показує поле пошуку з підказкою', () => {
    cy.mount(<SearchBar />);
    cy.get('input').should('have.attr', 'placeholder', 'Search your book');
  });

  it('по Enter додає запит у URL', () => {
    cy.mount(
      <>
        <SearchBar />
        <LocationDisplay />
      </>,
    );
    cy.get('input').type('dune{enter}');
    cy.get('[data-cy=search]').should('have.text', '?q=dune');
  });

  it('обрізає пробіли по краях', () => {
    cy.mount(
      <>
        <SearchBar />
        <LocationDisplay />
      </>,
    );
    cy.get('input').type('  dune  {enter}');
    cy.get('[data-cy=search]').should('have.text', '?q=dune');
  });

  it('без Enter URL не змінюється', () => {
    cy.mount(
      <>
        <SearchBar />
        <LocationDisplay />
      </>,
    );
    cy.get('input').type('dune');
    cy.get('[data-cy=search]').should('have.text', '');
  });

  it('підставляє запит із URL у поле', () => {
    cy.mount(<SearchBar />, { route: '/?q=hobbit' });
    cy.get('input').should('have.value', 'hobbit');
  });

  it('порожній запит прибирає q з URL', () => {
    cy.mount(
      <>
        <SearchBar />
        <LocationDisplay />
      </>,
      { route: '/?q=hobbit' },
    );
    cy.get('input').clear().type('{enter}');
    cy.get('[data-cy=search]').should('have.text', '');
  });
});
