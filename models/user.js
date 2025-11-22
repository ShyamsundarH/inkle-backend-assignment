'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.hasMany(models.Post, { foreignKey: 'authorId' });
      User.hasMany(models.Like, { foreignKey: 'userId' });
      User.hasMany(models.Follow, { as: 'Following', foreignKey: 'followerId' });
      User.hasMany(models.Follow, { as: 'Followers', foreignKey: 'followeeId' });
      User.hasMany(models.Block, { as: 'Blockees', foreignKey: 'blockerId' });
      User.hasMany(models.Block, { as: 'Blockers', foreignKey: 'blockedId' });
      User.hasMany(models.Activity, { foreignKey: 'actorId' });
    }
  }
  User.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: DataTypes.STRING,
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    passwordHash: DataTypes.STRING,
    role: { type: DataTypes.STRING, defaultValue: 'user' },
    isDeleted: { type: DataTypes.BOOLEAN, defaultValue: false }
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};