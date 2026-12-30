describe('Тестирование раздела Категории 5. Перенос', () => {

  beforeEach(() => {
    cy.visit('http://localhost:3000');
    cy.get('.preview').should('not.be.visible');
    cy.get('button.settings').click();
    cy.wait(500);
    cy.get('section[name="settings"] [cy="categories"]').click();
    cy.wait(500);

    // Создаём папку ForMove через новый инлайн-ввод
    cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type('ForMove').blur();

    // Создаём три категории внутри ForMove
    cy.contains('.folder-item', 'ForMove').within(() => {
      // Пустая кат
      cy.contains('.category-item', 'Add new category').click();
      cy.get('[cy="rename-input"]:visible').type('FirstEmpty').blur();

      // Источник
      cy.contains('.category-item', 'Add new category').click();
      cy.get('[cy="rename-input"]:visible').type('SourceCat').blur();

      // Цель
      cy.contains('.category-item', 'Add new category').click();
      cy.get('[cy="rename-input"]:visible').type('TargetCat').blur();
    });
  });
  const startMoveMode = () => {
    cy.contains('.category-item', 'SourceCat').click();
    cy.contains('.category-item', 'SourceCat').find('[cy="menu-move"]').click();
  };

  it('5.7 Отображение исходной категории', () => {
    startMoveMode();
    cy.contains('.category-item', 'SourceCat').should('have.class', 'self');
    cy.get('.screen-top-bar').contains('button', 'Cancel').should('be.visible');
  });

  it('5.8 Отображение целевой категории', () => {
    startMoveMode();
    cy.contains('.category-item', 'TargetCat').click();
    cy.contains('.category-item', 'TargetCat').should('have.class', 'outline');
    cy.contains('.category-item', 'TargetCat').find('.added').should('be.visible').and('contain.text', '+5');
  });

  it('5.8.1 Смена целевой категории', () => {
    startMoveMode();
    cy.contains('.category-item', 'TargetCat').click(); // первая
    cy.contains('.category-item', 'TargetCat').find('.added').should('contain.text', '+5');
    cy.contains('.category-item', 'FirstEmpty').click(); // первый клик снял выбор с TargetCat
    cy.contains('.category-item', 'TargetCat').should('not.have.class', 'outline');
    cy.contains('.category-item', 'TargetCat').find('.added').should('not.be.visible');
    cy.contains('.category-item', 'FirstEmpty').click(); // второй клик выбрал FirstEmpty
    cy.contains('.category-item', 'FirstEmpty').should('have.class', 'outline');
    cy.contains('.category-item', 'FirstEmpty').find('.added').should('contain.text', '+5');
  });

  it('5.9 Блокировка выбора папки', () => {
    startMoveMode();
    cy.contains('.folder-item', 'ForMove').contains('ForMove').click();
    cy.contains('.folder-item', 'ForMove').find('.folder').should('not.have.class', 'outline');
  });

  it(' 5.10 Перенос без удаления исходной категории', () => {
    startMoveMode();
    
    cy.contains('.category-item', 'TargetCat').click();
    cy.contains('.category-item', 'TargetCat').find('.added').should('contain.text', '+5');
    cy.get('.screen-top-bar').contains('button', 'Move to').should('be.visible').click();
    cy.contains('.category-item', 'SourceCat').should('be.visible');
    cy.contains('.category-item', 'SourceCat').find('.wrapper-count').should('contain.text', '0');
    cy.contains('.category-item', 'TargetCat').find('.wrapper-count').should('contain.text', '10');
  });

  it('5.11 Отмена переноса задач', () => {
    startMoveMode();
    
    cy.contains('.category-item', 'TargetCat').click();
    cy.contains('.category-item', 'TargetCat').find('.added').should('contain.text', '+5');
    cy.get('.screen-top-bar').contains('button', 'Cancel').should('be.visible').click();
    cy.get('.screen-top-bar').contains('button', 'Move to').should('not.be.visible');
    cy.contains('.category-item', 'SourceCat').should('be.visible');
    cy.contains('.category-item', 'TargetCat').should('not.have.class', 'outline');
    cy.contains('.category-item', 'TargetCat').find('.added').should('not.be.visible');
  });

  it('5.11.1 Отмена переноса задач сразу после входа (без выбора целевой категории)', () => {
    startMoveMode();
    cy.get('section[name="categories"] .screen-top-bar').contains('button', 'Cancel').should('be.visible').click();
    cy.get('section[name="categories"] .screen-top-bar').contains('button', 'Close').should('be.visible');
    cy.get('section[name="categories"] .screen-top-bar').contains('button', 'Move to').should('not.be.visible');
    cy.contains('.category-item', 'SourceCat').should('not.have.class', 'self');
  });
  

  it('5.12 Перенос с удалением исходной категории (Delete and Move)', () => {
    cy.contains('.category-item', 'SourceCat').find('.wrapper-count').should('contain.text', '5');
    cy.contains('.category-item', 'SourceCat').click();
    cy.contains('.category-item', 'SourceCat').find('[cy="menu-remove"]').click();
    cy.get('dialog#dialogElement').should('be.visible');
    cy.get('dialog#dialogElement [cy="dialog-action2"]').click();
    cy.contains('.category-item', 'TargetCat').click();
    cy.contains('.category-item', 'TargetCat').find('.added').should('contain.text', '+5');
    cy.get('.screen-top-bar').contains('button', 'Move to').should('be.visible').click();
    cy.contains('.category-item', 'SourceCat').should('not.exist');
    cy.contains('.category-item', 'TargetCat').find('.wrapper-count').should('contain.text', '10');
  });

});