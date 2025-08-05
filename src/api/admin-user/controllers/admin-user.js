'use strict';

module.exports = {
  // Get all users (Admin only)
  async getAllUsers(ctx) {
    try {
      const users = await strapi.query('plugin::users-permissions.user').findMany({
        populate: ['role']
      });

      ctx.send(users);
    } catch (error) {
      ctx.badRequest('Error fetching users', { error: error.message });
    }
  },

  // Suspend user
  async suspendUser(ctx) {
    const { userId } = ctx.params;
    const { reason } = ctx.request.body;

    try {
      await strapi.query('plugin::users-permissions.user').update({
        where: { id: userId },
        data: {
          isSuspended: true,
          suspendReason: reason || 'No reason provided'
        }
      });

      ctx.send({ message: 'User suspended successfully' });
    } catch (error) {
      ctx.badRequest('Error suspending user', { error: error.message });
    }
  },

  // Unsuspend user  
  async unsuspendUser(ctx) {
    const { userId } = ctx.params;

    try {
      await strapi.query('plugin::users-permissions.user').update({
        where: { id: userId },
        data: {
          isSuspended: false,
          suspendReason: null
        }
      });

      ctx.send({ message: 'User unsuspended successfully' });
    } catch (error) {
      ctx.badRequest('Error unsuspending user', { error: error.message });
    }
  }
};