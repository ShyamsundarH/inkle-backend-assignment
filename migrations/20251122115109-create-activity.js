'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Activities', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true
      },
      actorId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      verb: {
        type: Sequelize.STRING,
        allowNull: true
      },
      targetType: {
        type: Sequelize.STRING,
        allowNull: true
      },
      targetId: {
        type: Sequelize.UUID,
        allowNull: true
      },
      meta: {
        type: Sequelize.JSON,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
    await queryInterface.addIndex('Activities', ['createdAt'], { name: 'activities_createdAt_idx' });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('Activities', 'activities_createdAt_idx');
    await queryInterface.dropTable('Activities');
  }
};