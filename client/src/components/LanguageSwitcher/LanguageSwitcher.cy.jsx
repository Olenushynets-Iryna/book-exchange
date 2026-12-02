import LanguageSwitcher from './LanguageSwitcher';
import i18n from '../../i18n';

describe('LanguageSwitcher', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.mount(<LanguageSwitcher />);
  });

  afterEach(() => {
    i18n.changeLanguage('en');
  });

  it('показує дві кнопки: Eng та UA', () => {
    cy.get('button').should('have.length', 2);
    cy.contains('button', 'Eng').should('be.visible');
    cy.contains('button', 'UA').should('be.visible');
  });

  it('перемикає мову на українську і зберігає вибір', () => {
    cy.contains('button', 'UA').click();
    cy.wrap(i18n).its('language').should('eq', 'uk');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('lang')).to.eq('uk');
    });
  });

  it('перемикає назад на англійську', () => {
    cy.contains('button', 'UA').click();
    cy.contains('button', 'Eng').click();
    cy.wrap(i18n).its('language').should('eq', 'en');
  });
});
