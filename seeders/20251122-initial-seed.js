'use strict';

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up (queryInterface, Sequelize) {
    // Pre-generate UUIDs so posts can reference user ids
    const ownerId = uuidv4();
    const userAId = uuidv4();
    const userBId = uuidv4();

    const now = new Date();

    // Users
    await queryInterface.bulkInsert('Users', [
      {
        id: ownerId,
        name: 'Owner User',
        email: 'owner@example.com',
        passwordHash: bcrypt.hashSync('OwnerPass123', 10),
        role: 'owner',
        isDeleted: false,
        createdAt: now,
        updatedAt: now
      },
      {
        id: userAId,
        name: 'Alice Example',
        email: 'alice@example.com',
        passwordHash: bcrypt.hashSync('AlicePass123', 10),
        role: 'user',
        isDeleted: false,
        createdAt: now,
        updatedAt: now
      },
      {
        id: userBId,
        name: 'Bob Example',
        email: 'bob@example.com',
        passwordHash: bcrypt.hashSync('BobPass123', 10),
        role: 'user',
        isDeleted: false,
        createdAt: now,
        updatedAt: now
      }
    ], {});

    // Posts (two sample posts)
    await queryInterface.bulkInsert('Posts', [
      {
        id: uuidv4(),
        authorId: userAId,
        content: "Hello from Alice — this is sample post #1",
        isDeleted: false,
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        authorId: userBId,
        content: "Bob's first sample post — hi everyone!",
        isDeleted: false,
        createdAt: now,
        updatedAt: now
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    // Remove seeded posts and users (by email)
    await queryInterface.bulkDelete('Posts', {
      content: {
        [Sequelize.Op.in]: [
          "Hello from Alice — this is sample post #1",
          "Bob's first sample post — hi everyone!"
        ]
      }
    }, {});

    await queryInterface.bulkDelete('Users', {
      email: {
        [Sequelize.Op.in]: ['owner@example.com', 'alice@example.com', 'bob@example.com']
      }
    }, {});
  }
};
