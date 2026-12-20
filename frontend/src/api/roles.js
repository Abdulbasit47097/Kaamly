// Where each role lands after login / sign up
export const homeFor = (role) =>
  ({ admin: '/admin', worker: '/worker/profile', customer: '/search' })[role] || '/'
