var mongoose = require('mongoose');

var userSchema = new mongoose.Schema({
    provider:    { type: String, required: true, enum: ['google', 'github'] },
    providerId:  { type: String, required: true },
    displayName: { type: String, required: true, trim: true }
}, { timestamps: true });

userSchema.index({ provider: 1, providerId: 1 }, { unique: true });

var User = mongoose.model('User', userSchema);

async function findOrCreate(provider, profile) {
    var displayName = profile.displayName || profile.username || 'User';
    return User.findOneAndUpdate(
        { provider: provider, providerId: String(profile.id) },
        { $set: { displayName: displayName } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
}

module.exports = { User, findOrCreate };
