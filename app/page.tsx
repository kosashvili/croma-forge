// Root page — middleware handles auth redirect
// Authenticated users → /  (dashboard at (dashboard)/page.tsx)
// Unauthenticated → /login  (via middleware)
export { default } from './(dashboard)/page'
