/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('categories', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().nullable();
        table.string('name', 50).notNullable();
        table.enum('type', ['income', 'expense']).notNullable();
        table.string('icon', 10).notNullable();
        table.string('color', 7).notNullable();
        table.boolean('is_default').defaultTo(false);
        table.timestamp('created_at').defaultTo(knex.fn.now());

        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('categories');
};
