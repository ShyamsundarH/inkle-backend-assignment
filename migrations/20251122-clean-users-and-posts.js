'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Delete in order respecting FKs
    await queryInterface.bulkDelete('Likes', {}, { truncate: true, cascade: true, restartIdentity: true });
    await queryInterface.bulkDelete('Follows', {}, { truncate: true, cascade: true, restartIdentity: true });
    await queryInterface.bulkDelete('Blocks', {}, { truncate: true, cascade: true, restartIdentity: true });
    await queryInterface.bulkDelete('Activities', {}, { truncate: true, cascade: true, restartIdentity: true });
    await queryInterface.bulkDelete('Posts', {}, { truncate: true, cascade: true, restartIdentity: true });
    await queryInterface.bulkDelete('Users', {}, { truncate: true, cascade: true, restartIdentity: true });
  },

  async down(queryInterface, Sequelize) {
    // No restore
  }
};
