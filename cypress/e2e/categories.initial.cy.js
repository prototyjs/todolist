describe('Тестирование раздела Категории 1. Системные дефолты и начальное состояние', () => {

  beforeEach(() => {
    cy.visit('http://localhost:3000');
    cy.get('.preview').should('not.be.visible');
    cy.get('button.settings').click();
    cy.wait(500);
    cy.get('section[name="settings"] [cy="categories"]').click();
    cy.wait(500);
  });

  it('1.0.1 Шапка экрана', () => {
    cy.get('section[name="categories"] .screen-top-bar h4').should('contain', 'Categories');
  });

  it('1.1 Отображение папки Inbox...', () => {
    cy.contains('.folder-item', 'inbox').should('be.visible').within(() => {
      cy.contains('general').should('be.visible');
    });
  });

  it('1.2 Счетчик General', () => {
    cy.contains('.category-item', 'general').within(() => {
      cy.get('.wrapper-count').should('include.text', '0');
    });
  });

  it('1.3 Счетчик Inbox', () => {
    cy.contains('.folder-item', 'inbox').within(() => {
      cy.get('.count-folder').should('include.text', '1 of 5');
    });
  });

  it('1.4 Защита папки Inbox (нельзя свернуть)', () => {
    // Проверка иконки для inbox
    cy.contains('[cy="folder"]', 'inbox').find('sprite-icon[name="inbox"]').should('exist');

    // Папка inbox не реагирует на нажатие, поэтому меню не открывается
    cy.contains('[cy="folder"]', 'inbox').should('have.css', 'pointer-events', 'none');
    cy.contains('[cy="folder"]', 'inbox').find('.actions ul').should('not.exist');
  });

  it('1.5 Защита категории General', () => {
    // Проверка иконки для General
    cy.contains('.category-item', 'general').find('sprite-icon[name="general"]').should('exist');
    // Выбор категории
    cy.contains('.category-item', 'general').click();
    // Кнопка доступна Move Tasks, остальные скрыты
    cy.contains('.category-item', 'general').find('[cy="menu-move"]').should('be.visible').and('be.disabled');
    cy.contains('.category-item', 'general').find('[cy="menu-rename"]').should('not.be.visible');
    cy.contains('.category-item', 'general').find('[cy="menu-remove"]').should('not.be.visible');
  });

  it('1.6 Поле ввода скрыто по умолчанию', () => {
    cy.get('[cy="rename-input"]').should('not.be.visible');
  });

  it('1.0.2 Закрытие экрана Categories', () => {
    cy.get('section[name="categories"] [cy="close"]').click();
    cy.get('section[name="main"]').should('have.class', 'is-active');
  });
});
