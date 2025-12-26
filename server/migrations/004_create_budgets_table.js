/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('budgets', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.integer('category_id').unsigned().notNullable();
        table.decimal('monthly_limit', 15, 2).notNullable();
        table.integer('month').notNullable(); // 1-12
        table.integer('year').notNullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());

        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.foreign('category_id').references('id').inTable('categories').onDelete('CASCADE');

        table.unique(['user_id', 'category_id', 'month', 'year']);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('budgets');
};
