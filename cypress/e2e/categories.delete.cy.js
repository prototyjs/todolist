describe('Тестирование раздела Категории 5. Удаление', () => {

  beforeEach(() => {
    cy.visit('http://localhost:3000');
    cy.get('button.settings').click();
    cy.wait(300);
    cy.get('section[name="settings"] [cy="categories"]').click();
    cy.wait(300);
  });

 const createCategory = (folderName, categoryName) => {
    cy.contains('.folder-item', folderName).within(() => {
        cy.get('[cy="addCategory"]').click();
        cy.get('[cy="addCategory"] input[type="text"]').type(categoryName).blur();
        cy.contains('.category-item', categoryName).should('be.visible');
    });
};

  it('5.1 Защита непустой папки', () => {
    cy.get('[cy="addFolder"]').click();
    cy.get('[cy="addFolder"] input[type="text"]').type('NotEmpty').blur();
    createCategory('NotEmpty', 'Category 1');
    cy.contains('.folder-item', 'NotEmpty').contains('NotEmpty').click();
    cy.contains('.folder-item', 'NotEmpty').find('.folder [cy="menu-remove"]').should('be.disabled');
  });

  it('5.2 Удаление пустой папки', () => {
    cy.get('[cy="addFolder"]').click();
    cy.get('[cy="addFolder"] input[type="text"]').type('Empty').blur();
    cy.contains('.folder-item', 'Empty').contains('Empty').click();
    cy.contains('.folder-item', 'Empty').find('[cy="menu-remove"]').click();
    cy.contains('.folder-item', 'Empty').should('not.exist');
  });

  it('5.3 Удаление пустой категории', () => {
    cy.get('[cy="addFolder"]').click();
    cy.get('[cy="addFolder"] input[type="text"]').type('ForDeletion').blur();
    createCategory('ForDeletion', 'EmptyCat');
    cy.contains('.category-item', 'EmptyCat').click();
    cy.contains('.category-item', 'EmptyCat').find('[cy="menu-remove"]').click();
    cy.contains('.category-item', 'EmptyCat').should('not.exist');
  });

  it('5.4, 5.5, 5.6 Вызов, отмена и удаление категории с задачами', () => {
    cy.get('[cy="addFolder"]').click();
    cy.get('[cy="addFolder"] input[type="text"]').type('WithTasks').blur();
    createCategory('WithTasks', 'FirstCat');
    createCategory('WithTasks', 'SecondCat');
    cy.contains('.category-item', 'SecondCat').click();
    cy.contains('.category-item', 'SecondCat').find('[cy="menu-remove"]').click();
    cy.get('dialog#dialogElement').should('be.visible');
    cy.get('dialog#dialogElement h4').should('contain.text', 'This category contains tasks');
    
    // 5.5 Отмена
    cy.get('dialog#dialogElement [cy="dialog-cancel"]').click();
    cy.get('dialog#dialogElement').should('not.be.visible');
    cy.contains('.category-item', 'SecondCat').should('be.visible');

    // 5.6 Удаление
    cy.contains('.category-item', 'SecondCat').click();
    cy.contains('.category-item', 'SecondCat').find('[cy="menu-remove"]').click();
    cy.get('dialog#dialogElement [cy="dialog-action"]').click();
    
    cy.contains('.category-item', 'SecondCat').should('not.exist');
  });
});