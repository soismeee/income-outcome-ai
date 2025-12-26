/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('goals', (table) => {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.string('name', 100).notNullable();
        table.string('icon', 10).notNullable();
        table.string('color', 7).notNullable();
        table.decimal('target_amount', 15, 2).notNullable();
        table.decimal('current_amount', 15, 2).defaultTo(0);
        table.date('deadline').nullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());

        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('goals');
};
