describe('Тестирование раздела Категории 4. Редактирование', () => {

  beforeEach(() => {
    cy.visit('http://localhost:3000');
    cy.get('.preview').should('not.be.visible');
    cy.get('button.settings').click();
    cy.wait(500);
    cy.get('section[name="settings"] [cy="categories"]').click();
    cy.wait(500);

    cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type('ForEditing').blur();
    cy.contains('.folder .title', 'ForEditing').should('be.visible');
  });

  const openRenameMode = () => {
    cy.contains('.folder-item', 'ForEditing').within(() => {
      cy.get('.folder').click();
      cy.get('.folder [cy="menu-rename"]').should('be.visible').click();
      cy.get('.folder [cy="rename-input"]').should('be.visible');
    });
  };

  it('4.1 Вход в режим Rename', () => {
    openRenameMode();
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-input"]:visible').should('have.value', 'ForEditing');
  });

  it('4.2 Очистка поля крестиком', () => {
    openRenameMode();
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-cancel"]:visible').click();
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-input"]:visible').should('have.value', '');
  });

  it('4.3 Ограничение длины', () => {
    openRenameMode();
    // 21 символ
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-input"]:visible').clear().type('ДлиннющееНазваниеПапк');
    // обрезано до 20
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-input"]:visible').should('have.value', 'ДлиннющееНазваниеПап');
  });

  it('4.4 Автосохранение (blur)', () => {
    openRenameMode();
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-input"]:visible').clear().type('NewName');
    cy.contains('h4', 'Categories').click();
    cy.contains('.folder-item', 'NewName').should('be.visible');
    cy.contains('.folder-item', 'NewName').find('[cy="rename-input"]').should('not.be.visible');
  });

  it('4.5 Отмена при пустом поле', () => {
    openRenameMode();
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-input"]:visible').clear();
    cy.contains('h4', 'Categories').click();

    // проверяем, что имя осталось прежним
    cy.contains('.folder-item', 'ForEditing').should('be.visible');
    // инпут не виден
    cy.contains('.folder-item', 'ForEditing').find('[cy="rename-input"]').should('not.be.visible');
  });
});