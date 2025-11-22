'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Activity extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Activity.belongsTo(models.User, { as: 'Actor', foreignKey: 'actorId' });
    }
  }
  Activity.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    actorId: { type: DataTypes.UUID, allowNull: false },
    verb: DataTypes.STRING,
    targetType: DataTypes.STRING,
    targetId: DataTypes.UUID,
    meta: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'Activity',
  });
  return Activity;
};