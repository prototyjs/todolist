describe('Тестирование раздела Категории 2. Создание элементов + 3. Валидация', () => {

  beforeEach(() => {
    cy.visit('http://localhost:3000');
    cy.get('.preview').should('not.be.visible');
    cy.get('button.settings').click();
    cy.wait(500);
    cy.get('section[name="settings"] [cy="categories"]').click();
    cy.wait(500);
  }); 

  it('2.1 Вызов поля создания папки', () => {
    cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').should('be.visible');
    cy.get('[cy="rename-input"]:visible').should('have.value', '');
  });

  it('2.2 Создание папки', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
  cy.get('[cy="rename-input"]:visible').type('Work').blur();
  cy.contains('.folder .title', /^Work$/).parents('.folder').find('.count-folder').should('have.text', '0 of 5');
});

  it('2.3 Отмена создания папки (по блюру)', () => {
  cy.get('.folder').then(($folders) => {
      const initialCount = $folders.length;
      cy.contains('[cy="folder"]', 'Add new folder').click();
      cy.get('[cy="rename-input"]:visible').blur();
      cy.get('[cy="rename-input"]').should('not.be.visible');
      cy.get('.folder').should('have.length', initialCount);
    });
  });

  it('2.3.5 Очистка поля создания папки через крестик', () => {
    cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type('Study');
    cy.get('[cy="rename-cancel"]:visible').click();
    cy.get('[cy="rename-input"]:visible').should('be.visible').and('be.focused').and('have.value', '');
    cy.contains('.folder .title', 'Study').should('not.exist');
    
});


  it('2.4 Вызов поля создания категории', () => {
   cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type('Work').blur();
    cy.contains('.folder-item', 'Work').within(() => {
    cy.contains('.category-item', 'Add new category').click();
    cy.get('[cy="rename-input"]:visible').should('be.visible').and('be.focused').and('have.value', '');
    });
});

  it('2.5 Создание категории', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type('Work').blur();
    cy.contains('.folder-item', 'Work').within(() => {
    cy.contains('.category-item', 'Add new category').click();
    cy.get('[cy="rename-input"]:visible').type('Sport').blur();
    cy.contains('.category-item .title', /^Sport$/).should('be.visible');
    cy.get('.count-folder').should('have.text', '1 of 5');
    });
});

  it('2.6 Отмена создания категории', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
  cy.get('[cy="rename-input"]:visible').type('Work').blur();
  cy.contains('.folder-item', 'Work').within(() => {
  cy.contains('.category-item', 'Add new category').click();
  cy.get('[cy="rename-input"]:visible').blur();
  cy.get('[cy="rename-input"]').should('not.be.visible');
  cy.get('.count-folder').should('have.text', '0 of 5');
  });
});

it('2.6.5 Очистка поля создания категории через крестик', () => {
    cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type('Work').blur();
    cy.contains('.folder-item', 'Work').within(() => {
        cy.contains('.category-item', 'Add new category').click();
        cy.get('[cy="rename-input"]:visible').type('Code');
        cy.get('[cy="rename-cancel"]:visible').click();
        cy.get('[cy="rename-input"]:visible').should('be.visible').and('be.focused').and('have.value', '');
        cy.contains('.category-item .title', 'Code').should('not.exist');
    });
});


/* дубль, см. 2.3 и 2.6 it('3.1 Валидация пустого ввода', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
  cy.get('dialog#dialogField [cy="dialog-create"]').should('be.disabled');
  cy.get('dialog#dialogField input[type="text"]').type('А');
  cy.get('dialog#dialogField [cy="dialog-create"]').should('not.be.disabled');
  cy.get('dialog#dialogField input[type="text"]').clear();
  cy.get('dialog#dialogField [cy="dialog-create"]').should('be.disabled');
}); */

it('3.2 Нижняя граница длины', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
  cy.get('[cy="rename-input"]:visible').type('A').blur();
  cy.contains('.folder .title', /^A$/).should('be.visible');
});

it('3.3 Спецсимволы', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
  cy.get('[cy="rename-input"]:visible').type('Test_#1').blur();
  cy.contains('.folder .title', 'Test_#1').should('be.visible');
});

it('3.4 Строка из пробелов', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
  cy.get('[cy="rename-input"]:visible').type('   ').blur();
  cy.get('.folder .title').contains(/^\s+$/).should('not.exist');
});

it('3.5 Максимальный лимит папок', () => {
  for (let i = 1; i <= 4; i++) {
    cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type(`Folder ${i}`).blur();
    cy.contains('.folder .title', `Folder ${i}`).should('be.visible');
  }
  cy.contains('.folder-item', 'Add new folder').should('not.be.visible');
});

it('3.6 Максимальный лимит категорий', () => {
  cy.contains('[cy="folder"]', 'Add new folder').click();
    cy.get('[cy="rename-input"]:visible').type('Max').blur();
    cy.contains('.folder .title', /^Max$/).should('be.visible');
    cy.contains('.folder-item', 'Max').within(() => {
        for (let i = 1; i <= 5; i++) {
            cy.contains('.category-item', 'Add new category').click();
            cy.get('[cy="rename-input"]:visible').type(`Category ${i}`).blur();
            cy.contains('.category-item .title', `Category ${i}`).should('be.visible');
            if (i === 1) {
                cy.contains('.category-item', 'Category 1').should('contain.text', '0');
            } else {
                cy.contains('.category-item', `Category ${i}`).should('contain.text', '5');
            }
        }
        cy.get('.count-folder').should('have.text', '5 of 5');
        cy.contains('.category-item', 'Add new category').should('not.be.visible');
    });
});
});
