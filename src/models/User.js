const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    ubcEduCwlPuid: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    displayName: String,
    email: String,
    roles: [String],
    attributes: {
        type: Map,
        of: mongoose.Schema.Types.Mixed
    },
    firstLogin: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
