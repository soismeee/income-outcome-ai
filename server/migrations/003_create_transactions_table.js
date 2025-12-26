/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('transactions', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.integer('category_id').unsigned().notNullable();
        table.enum('type', ['income', 'expense']).notNullable();
        table.decimal('amount', 15, 2).notNullable();
        table.date('date').notNullable();
        table.string('description', 255).nullable();
        table.boolean('is_recurring').defaultTo(false);
        table.timestamp('created_at').defaultTo(knex.fn.now());

        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.foreign('category_id').references('id').inTable('categories').onDelete('RESTRICT');

        table.index(['user_id', 'date']);
        table.index(['user_id', 'type']);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('transactions');
};
