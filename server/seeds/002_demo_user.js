const bcrypt = require('bcryptjs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function (knex) {
    // Check if demo user exists
    const existingUser = await knex('users').where('email', 'demo@trackduit.com').first();

    if (!existingUser) {
        // Create demo user
        const hashedPassword = await bcrypt.hash('demo123', 10);

        const [userId] = await knex('users').insert({
            name: 'Demo User',
            email: 'demo@trackduit.com',
            password: hashedPassword
        });

        // Get default categories
        const incomeCategories = await knex('categories').where({ type: 'income', is_default: true });
        const expenseCategories = await knex('categories').where({ type: 'expense', is_default: true });

        const gajiCategory = incomeCategories.find(c => c.name === 'Gaji');
        const freelanceCategory = incomeCategories.find(c => c.name === 'Freelance');
        const makanCategory = expenseCategories.find(c => c.name === 'Makan');
        const transportCategory = expenseCategories.find(c => c.name === 'Transport');
        const tagihanCategory = expenseCategories.find(c => c.name === 'Tagihan');
        const hiburanCategory = expenseCategories.find(c => c.name === 'Hiburan');
        const belanjaCategory = expenseCategories.find(c => c.name === 'Belanja');

        // Get current date info
        const now = new Date();
        const today = now.toISOString().split('T')[0];
        const yesterday = new Date(now - 86400000).toISOString().split('T')[0];
        const twoDaysAgo = new Date(now - 86400000 * 2).toISOString().split('T')[0];
        const lastWeek = new Date(now - 86400000 * 7).toISOString().split('T')[0];

        // Insert sample transactions
        await knex('transactions').insert([
            // Income
            {
                user_id: userId,
                category_id: gajiCategory.id,
                type: 'income',
                amount: 8500000,
                date: today,
                description: 'Gaji bulanan Desember'
            },
            {
                user_id: userId,
                category_id: freelanceCategory.id,
                type: 'income',
                amount: 2000000,
                date: lastWeek,
                description: 'Project freelance web design'
            },

            // Expenses
            {
                user_id: userId,
                category_id: makanCategory.id,
                type: 'expense',
                amount: 150000,
                date: today,
                description: 'Makan siang di restoran'
            },
            {
                user_id: userId,
                category_id: transportCategory.id,
                type: 'expense',
                amount: 500000,
                date: yesterday,
                description: 'Isi bensin'
            },
            {
                user_id: userId,
                category_id: tagihanCategory.id,
                type: 'expense',
                amount: 1200000,
                date: twoDaysAgo,
                description: 'Tagihan listrik & air'
            },
            {
                user_id: userId,
                category_id: hiburanCategory.id,
                type: 'expense',
                amount: 350000,
                date: lastWeek,
                description: 'Nonton bioskop dan makan'
            },
            {
                user_id: userId,
                category_id: belanjaCategory.id,
                type: 'expense',
                amount: 750000,
                date: lastWeek,
                description: 'Belanja kebutuhan bulanan'
            },
            {
                user_id: userId,
                category_id: makanCategory.id,
                type: 'expense',
                amount: 85000,
                date: yesterday,
                description: 'Kopi dan snack'
            }
        ]);

        // Insert sample budgets
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        await knex('budgets').insert([
            { user_id: userId, category_id: makanCategory.id, monthly_limit: 2000000, month: currentMonth, year: currentYear },
            { user_id: userId, category_id: transportCategory.id, monthly_limit: 1000000, month: currentMonth, year: currentYear },
            { user_id: userId, category_id: belanjaCategory.id, monthly_limit: 1500000, month: currentMonth, year: currentYear },
            { user_id: userId, category_id: hiburanCategory.id, monthly_limit: 500000, month: currentMonth, year: currentYear },
            { user_id: userId, category_id: tagihanCategory.id, monthly_limit: 2000000, month: currentMonth, year: currentYear }
        ]);

        // Insert sample goals
        await knex('goals').insert([
            {
                user_id: userId,
                name: 'Liburan ke Bali',
                icon: '🏝️',
                color: '#f59e0b',
                target_amount: 10000000,
                current_amount: 6500000,
                deadline: new Date(currentYear, 5, 30).toISOString().split('T')[0] // June 30
            },
            {
                user_id: userId,
                name: 'iPhone Baru',
                icon: '📱',
                color: '#8b5cf6',
                target_amount: 20000000,
                current_amount: 8000000,
                deadline: new Date(currentYear, 11, 31).toISOString().split('T')[0] // Dec 31
            },
            {
                user_id: userId,
                name: 'Dana Darurat',
                icon: '🛡️',
                color: '#10b981',
                target_amount: 50000000,
                current_amount: 25000000,
                deadline: new Date(currentYear + 1, 5, 30).toISOString().split('T')[0] // Next year June
            }
        ]);

        console.log('✓ Demo user created: demo@trackduit.com / demo123');
        console.log('✓ Sample transactions created');
        console.log('✓ Sample budgets created');
        console.log('✓ Sample goals created');
    } else {
        console.log('Demo user already exists, skipping...');
    }
};
