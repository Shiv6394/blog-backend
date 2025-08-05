'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/auth/register',
      handler: 'auth.register',
      config: {
        auth: false,
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST', 
      path: '/auth/login',
      handler: 'auth.login',
      config: {
        auth: false,
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/auth/verify-otp',
      handler: 'auth.verifyOtp', 
      config: {
        auth: false,
        policies: [],
        middlewares: []
      }
    }
    ,
    {
  method: 'POST',
  path: '/auth/google',
  handler: 'auth.googleLogin',
  config: {
    auth: false,
    policies: [],
    middlewares: []
  }
},
  ]
};