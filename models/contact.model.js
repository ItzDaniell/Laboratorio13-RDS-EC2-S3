const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Contact = sequelize.define('Contact', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    last_name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    birth_date: { type: DataTypes.DATE, allowNull: false },
    photo: { type: DataTypes.STRING, allowNull: false }
}, {
  tableName: 'contacts',
  timestamps: true
});

module.exports = Contact;