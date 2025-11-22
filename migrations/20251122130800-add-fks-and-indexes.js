'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Posts: make authorId nullable and add FK + indexes
    await queryInterface.changeColumn('Posts', 'authorId', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    await queryInterface.addIndex('Posts', ['authorId'], { name: 'posts_authorId_idx' });
    await queryInterface.addIndex('Posts', ['createdAt'], { name: 'posts_createdAt_idx' });

    await queryInterface.addConstraint('Posts', {
      fields: ['authorId'],
      type: 'foreign key',
      name: 'posts_authorId_fkey',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    // Likes: FKs, unique composite, helpful index
    await queryInterface.addConstraint('Likes', {
      fields: ['userId'],
      type: 'foreign key',
      name: 'likes_userId_fkey',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('Likes', {
      fields: ['postId'],
      type: 'foreign key',
      name: 'likes_postId_fkey',
      references: { table: 'Posts', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('Likes', {
      fields: ['userId', 'postId'],
      type: 'unique',
      name: 'likes_user_post_unique',
    });

    await queryInterface.addIndex('Likes', ['postId'], { name: 'likes_postId_idx' });

    // Follows: FKs, unique composite
    await queryInterface.addConstraint('Follows', {
      fields: ['followerId'],
      type: 'foreign key',
      name: 'follows_followerId_fkey',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Follows', {
      fields: ['followeeId'],
      type: 'foreign key',
      name: 'follows_followeeId_fkey',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Follows', {
      fields: ['followerId', 'followeeId'],
      type: 'unique',
      name: 'follows_follower_followee_unique',
    });

    // Blocks: FKs, unique composite
    await queryInterface.addConstraint('Blocks', {
      fields: ['blockerId'],
      type: 'foreign key',
      name: 'blocks_blockerId_fkey',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Blocks', {
      fields: ['blockedId'],
      type: 'foreign key',
      name: 'blocks_blockedId_fkey',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Blocks', {
      fields: ['blockerId', 'blockedId'],
      type: 'unique',
      name: 'blocks_blocker_blocked_unique',
    });

    // Activities: ensure FK and index
    await queryInterface.addConstraint('Activities', {
      fields: ['actorId'],
      type: 'foreign key',
      name: 'activities_actorId_fkey',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    // Reverse order: remove constraints/indexes
    await queryInterface.removeConstraint('Activities', 'activities_actorId_fkey');

    await queryInterface.removeConstraint('Blocks', 'blocks_blocker_blocked_unique');
    await queryInterface.removeConstraint('Blocks', 'blocks_blockedId_fkey');
    await queryInterface.removeConstraint('Blocks', 'blocks_blockerId_fkey');

    await queryInterface.removeConstraint('Follows', 'follows_follower_followee_unique');
    await queryInterface.removeConstraint('Follows', 'follows_followeeId_fkey');
    await queryInterface.removeConstraint('Follows', 'follows_followerId_fkey');

    await queryInterface.removeIndex('Likes', 'likes_postId_idx');
    await queryInterface.removeConstraint('Likes', 'likes_user_post_unique');
    await queryInterface.removeConstraint('Likes', 'likes_postId_fkey');
    await queryInterface.removeConstraint('Likes', 'likes_userId_fkey');

    await queryInterface.removeConstraint('Posts', 'posts_authorId_fkey');
    await queryInterface.removeIndex('Posts', 'posts_createdAt_idx');
    await queryInterface.removeIndex('Posts', 'posts_authorId_idx');

    // Revert Posts.authorId to NOT NULL (original state)
    await queryInterface.changeColumn('Posts', 'authorId', {
      type: Sequelize.UUID,
      allowNull: false,
    });
  },
};
