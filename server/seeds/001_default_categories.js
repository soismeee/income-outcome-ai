/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
    // Clear existing default categories
    await knex('categories').where('is_default', true).del();

    // Insert default categories
    await knex('categories').insert([
        // Income categories
        { user_id: null, name: 'Gaji', type: 'income', icon: '💰', color: '#10b981', is_default: true },
        { user_id: null, name: 'Bonus', type: 'income', icon: '🎁', color: '#059669', is_default: true },
        { user_id: null, name: 'Investasi', type: 'income', icon: '📈', color: '#047857', is_default: true },
        { user_id: null, name: 'Freelance', type: 'income', icon: '💻', color: '#0d9488', is_default: true },
        { user_id: null, name: 'Lainnya', type: 'income', icon: '💵', color: '#14b8a6', is_default: true },

        // Expense categories
        { user_id: null, name: 'Makan', type: 'expense', icon: '🍽️', color: '#ef4444', is_default: true },
        { user_id: null, name: 'Transport', type: 'expense', icon: '🚗', color: '#f97316', is_default: true },
        { user_id: null, name: 'Belanja', type: 'expense', icon: '🛒', color: '#eab308', is_default: true },
        { user_id: null, name: 'Tagihan', type: 'expense', icon: '📄', color: '#8b5cf6', is_default: true },
        { user_id: null, name: 'Hiburan', type: 'expense', icon: '🎬', color: '#ec4899', is_default: true },
        { user_id: null, name: 'Kesehatan', type: 'expense', icon: '💊', color: '#06b6d4', is_default: true },
        { user_id: null, name: 'Pendidikan', type: 'expense', icon: '📚', color: '#3b82f6', is_default: true },
        { user_id: null, name: 'Lainnya', type: 'expense', icon: '📦', color: '#64748b', is_default: true }
    ]);
};
