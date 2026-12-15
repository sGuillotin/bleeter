const mongoose = require('mongoose');
const _ = require('underscore');

const setContent = (content) => (typeof content === 'string' ? content.trim() : content);

// best to always either have required or default, but no need for both
const PostSchema = new mongoose.Schema({
    authorId: { // owner --> authorId
        type: mongoose.Schema.ObjectId,
        required: true,
        ref: 'Account',
    },
    content: { // name --> content
        type: String,
        required: true,
        trim: true,
        set: setContent,
    },
    isPrivate: {
        type: Boolean,
        default: true
    }
    // isAd
    // createdDate - "X ago" feature
});

// what we need to send to client
PostSchema.statics.toAPI = (doc) => ({
    content: doc.content,
});

const PostModel = mongoose.model('Post', PostSchema);

module.exports = PostModel;