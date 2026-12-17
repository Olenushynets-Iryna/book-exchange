import { filterBooks } from './filterBooks';

const books = [
  {
    title: 'Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    genre: 'Mystery',
    fundraiser: 'Azov',
    price: 650,
  },
  {
    title: 'Five little pigs',
    author: 'Agatha Christie',
    genre: 'Fantasy',
    fundraiser: '47th Separate Mechanized Brigade',
    price: 350,
  },
];

const empty = { q: '', genre: '', fundraiser: '', minPrice: '', maxPrice: '' };

describe('filterBooks', () => {
  it('без фільтрів повертає всі книги', () => {
    expect(filterBooks(books, empty)).to.have.length(2);
  });

  it('шукає за назвою без урахування регістру', () => {
    const result = filterBooks(books, { ...empty, q: 'SHERLOCK' });
    expect(result).to.have.length(1);
    expect(result[0].title).to.eq('Sherlock Holmes');
  });

  it('шукає за автором', () => {
    const result = filterBooks(books, { ...empty, q: 'christie' });
    expect(result[0].title).to.eq('Five little pigs');
  });

  it('ігнорує пробіли в запиті', () => {
    expect(filterBooks(books, { ...empty, q: '  pigs  ' })).to.have.length(1);
  });

  it('фільтрує за жанром', () => {
    const result = filterBooks(books, { ...empty, genre: 'Fantasy' });
    expect(result).to.have.length(1);
  });

  it('фільтрує за збором', () => {
    const result = filterBooks(books, { ...empty, fundraiser: 'Azov' });
    expect(result[0].title).to.eq('Sherlock Holmes');
  });

  it('фільтрує за мінімальною ціною', () => {
    const result = filterBooks(books, { ...empty, minPrice: '500' });
    expect(result).to.have.length(1);
    expect(result[0].price).to.eq(650);
  });

  it('фільтрує за максимальною ціною', () => {
    const result = filterBooks(books, { ...empty, maxPrice: '400' });
    expect(result).to.have.length(1);
    expect(result[0].price).to.eq(350);
  });

  it('поєднує кілька фільтрів', () => {
    const result = filterBooks(books, {
      ...empty,
      genre: 'Mystery',
      minPrice: '600',
      maxPrice: '700',
    });
    expect(result).to.have.length(1);
  });

  it('якщо нічого не підходить, повертає порожній масив', () => {
    expect(filterBooks(books, { ...empty, q: 'nothing' })).to.have.length(0);
  });
});
