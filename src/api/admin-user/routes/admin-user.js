module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/admin-users',
      handler: 'admin-user.getAllUsers',
      config: {
        policies: ['admin::isAuthenticatedAdmin']
      }
    },
    {
      method: 'PUT',
      path: '/admin-users/:userId/suspend',
      handler: 'admin-user.suspendUser',
      config: {
        policies: ['admin::isAuthenticatedAdmin']
      }
    },
    {
      method: 'PUT',
      path: '/admin-users/:userId/unsuspend', 
      handler: 'admin-user.unsuspendUser',
      config: {
        policies: ['admin::isAuthenticatedAdmin']
      }
    }
  ]
};