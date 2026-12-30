describe('Todo App Verification', () => {
  it('Should display a task list with task cards', () => {
    cy.visit('http://localhost:3000');
    cy.get('.preview').should('not.be.visible');

    // Список задач на главном экране
    cy.get('section[name="main"]').should('have.class', 'is-active');
    cy.get('main.list').should('be.visible');

    // Создаём задачу через интерфейс, чтобы проверить отображение карточки
    cy.get('button.add').click();
    cy.get('section[name="task"]').should('have.class', 'is-active');
    cy.wait(500);
    cy.get('section[name="task"] input[type="text"]').type('Test task');
    cy.contains('button', 'Done').click();

    cy.get('section[name="main"]').should('have.class', 'is-active');
    cy.wait(500);
    cy.get('main.list .card').should('be.visible').and('contain.text', 'Test task');
  });
});
