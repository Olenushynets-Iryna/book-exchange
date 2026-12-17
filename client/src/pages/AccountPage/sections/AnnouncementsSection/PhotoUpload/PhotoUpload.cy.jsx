import PhotoUpload from './PhotoUpload';

const pngFile = {
  contents: Cypress.Buffer.from('fake image'),
  fileName: 'cover.png',
  mimeType: 'image/png',
};

describe('PhotoUpload', () => {
  it('без картинки показує іконку і підпис', () => {
    cy.mount(<PhotoUpload />);
    cy.contains('Add a photo').should('be.visible');
    cy.get('img').should('not.exist');
  });

  it('працює у варіанті avatar', () => {
    cy.mount(<PhotoUpload variant="avatar" />);
    cy.contains('Add a photo').should('be.visible');
    cy.get('svg circle').should('exist');
  });

  it('приймає лише jpg, png і webp', () => {
    cy.mount(<PhotoUpload />);
    cy.get('input[type="file"]').should(
      'have.attr',
      'accept',
      'image/jpeg,image/png,image/webp',
    );
  });

  it('показує поточну картинку, якщо передано imageUrl', () => {
    cy.mount(<PhotoUpload imageUrl="/cover.png" />);
    cy.get('img')
      .should('have.attr', 'alt', 'Preview')
      .and('have.attr', 'src', '/cover.png');
  });

  it('після вибору файлу викликає onSelect і показує превʼю', () => {
    const onSelect = cy.stub().as('onSelect');
    cy.mount(<PhotoUpload onSelect={onSelect} />);
    cy.get('input[type="file"]').selectFile(pngFile, { force: true });
    cy.get('@onSelect').should('have.been.calledOnce');
    cy.get('img')
      .should('have.attr', 'src')
      .and('match', /^blob:/);
  });

  it('вибір файлу працює і без onSelect', () => {
    cy.mount(<PhotoUpload />);
    cy.get('input[type="file"]').selectFile(pngFile, { force: true });
    cy.get('img').should('exist');
  });
});
