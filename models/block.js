'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Block extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Block.belongsTo(models.User, { as: 'Blocker', foreignKey: 'blockerId' });
      Block.belongsTo(models.User, { as: 'Blocked', foreignKey: 'blockedId' });
    }
  }
  Block.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    blockerId: { type: DataTypes.UUID, allowNull: false },
    blockedId: { type: DataTypes.UUID, allowNull: false }
  }, {
    sequelize,
    modelName: 'Block',
  });
  return Block;
};