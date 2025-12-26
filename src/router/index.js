import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../pages/Dashboard.vue'
import Transactions from '../pages/Transactions.vue'
import AddTransaction from '../pages/AddTransaction.vue'
import Reports from '../pages/Reports.vue'
import Settings from '../pages/Settings.vue'
import Categories from '../pages/Categories.vue'
import Budget from '../pages/Budget.vue'
import Goals from '../pages/Goals.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: Login,
        meta: { requiresAuth: false, hideNav: true }
    },
    {
        path: '/register',
        name: 'Register',
        component: Register,
        meta: { requiresAuth: false, hideNav: true }
    },
    {
        path: '/',
        name: 'Dashboard',
        component: Dashboard,
        meta: { requiresAuth: true }
    },
    {
        path: '/transactions',
        name: 'Transactions',
        component: Transactions,
        meta: { requiresAuth: true }
    },
    {
        path: '/add',
        name: 'AddTransaction',
        component: AddTransaction,
        meta: { requiresAuth: true }
    },
    {
        path: '/reports',
        name: 'Reports',
        component: Reports,
        meta: { requiresAuth: true }
    },
    {
        path: '/settings',
        name: 'Settings',
        component: Settings,
        meta: { requiresAuth: true }
    },
    {
        path: '/categories',
        name: 'Categories',
        component: Categories,
        meta: { requiresAuth: true }
    },
    {
        path: '/budget',
        name: 'Budget',
        component: Budget,
        meta: { requiresAuth: true }
    },
    {
        path: '/goals',
        name: 'Goals',
        component: Goals,
        meta: { requiresAuth: true }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// Navigation guard
router.beforeEach((to, from, next) => {
    const user = localStorage.getItem('trackduit_user')
    const isAuthenticated = !!user

    if (to.meta.requiresAuth && !isAuthenticated) {
        // Redirect to login if not authenticated
        next('/login')
    } else if (!to.meta.requiresAuth && isAuthenticated && (to.path === '/login' || to.path === '/register')) {
        // Redirect to dashboard if already logged in
        next('/')
    } else {
        next()
    }
})

export default router
