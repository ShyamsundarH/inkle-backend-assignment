'use strict';

/**
 * Idempotent migration to ensure Activities table uses UUID primary key.
 * Strategy:
 * - Inspect current Activities.id column.
 * - If not UUID, create Activities_new with correct schema (UUID PK), copy data (omit id to use default),
 *   drop old Activities, and rename Activities_new -> Activities. Recreate index on createdAt.
 * - If already UUID, do nothing.
 */

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Describe table to detect current column types
    let table;
    try {
      table = await queryInterface.describeTable('Activities');
    } catch (e) {
      // If table doesn't exist, nothing to do (other migration creates it)
      return;
    }

    const idCol = table && table.id;
    const isUUID = idCol && typeof idCol.type === 'string' && idCol.type.toUpperCase().includes('UUID');

    if (isUUID) {
      // Ensure createdAt index exists (idempotent attempt)
      try {
        await queryInterface.addIndex('Activities', ['createdAt'], { name: 'activities_createdAt_idx' });
      } catch (_) {}
      // Ensure FK on actorId exists
      try {
        await queryInterface.addConstraint('Activities', {
          fields: ['actorId'],
          type: 'foreign key',
          name: 'activities_actorId_fkey',
          references: { table: 'Users', field: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        });
      } catch (_) {}
      return;
    }

    // Recreate table with correct schema
    await queryInterface.createTable('Activities_new', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      actorId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      verb: { type: Sequelize.STRING, allowNull: true },
      targetType: { type: Sequelize.STRING, allowNull: true },
      targetId: { type: Sequelize.UUID, allowNull: true },
      meta: { type: Sequelize.JSON, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    // Copy data from old Activities to Activities_new.
    // Omit id so UUID default is used. Only copy columns that exist in old table.
    const cols = [];
    if (table.actorId) cols.push('"actorId"');
    if (table.verb) cols.push('"verb"');
    if (table.targetType) cols.push('"targetType"');
    if (table.targetId) cols.push('"targetId"');
    if (table.meta) cols.push('"meta"');
    if (table.createdAt) cols.push('"createdAt"');
    if (table.updatedAt) cols.push('"updatedAt"');

    if (cols.length) {
      const colList = cols.join(', ');
      const insertSql = `INSERT INTO "Activities_new" (${colList}) SELECT ${colList} FROM "Activities"`;
      await queryInterface.sequelize.query(insertSql);
    }

    // Ensure index on createdAt
    await queryInterface.addIndex('Activities_new', ['createdAt'], { name: 'activities_createdAt_idx' });

    // Swap tables
    await queryInterface.dropTable('Activities');
    await queryInterface.renameTable('Activities_new', 'Activities');
  },

  async down(queryInterface, Sequelize) {
    // Best-effort revert: if Activities.id is UUID, recreate with integer id and copy back.
    let table;
    try {
      table = await queryInterface.describeTable('Activities');
    } catch (e) {
      return;
    }
    const idCol = table && table.id;
    const isUUID = idCol && typeof idCol.type === 'string' && idCol.type.toUpperCase().includes('UUID');
    if (!isUUID) return; // nothing to do

    await queryInterface.createTable('Activities_int', {
      id: { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
      actorId: { type: Sequelize.UUID, allowNull: false },
      verb: { type: Sequelize.STRING, allowNull: true },
      targetType: { type: Sequelize.STRING, allowNull: true },
      targetId: { type: Sequelize.UUID, allowNull: true },
      meta: { type: Sequelize.JSON, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    const cols = ['"actorId"', '"verb"', '"targetType"', '"targetId"', '"meta"', '"createdAt"', '"updatedAt"'];
    const insertSql = `INSERT INTO "Activities_int" (${cols.join(', ')}) SELECT ${cols.join(', ')} FROM "Activities"`;
    await queryInterface.sequelize.query(insertSql);

    try { await queryInterface.removeIndex('Activities', 'activities_createdAt_idx'); } catch (_) {}

    await queryInterface.dropTable('Activities');
    await queryInterface.renameTable('Activities_int', 'Activities');
  },
};
