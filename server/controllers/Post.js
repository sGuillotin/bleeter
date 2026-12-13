const models = require('../models');
const Post = models.Post;

const mainFeedPage = async (req, res) => {
    return res.render('app');
};

const makePost = async (req, res) => {
    if (!req.body.content) {
        return res.status(400).json({ error: 'text is required, apparently.' });
    }

    const postData = {
        content: req.body.content,
        authorId: req.session.account._id,
        // store author username+pfp here so we can easily display them later in the feed
        // OR
        // use .populate later on authorId
    };

    try {
        const newPost = new Post(postData);
        await newPost.save();
        console.log({ content: newPost.content, authorId: newPost.authorId });
        return res.status(201).json({ content: newPost.content, authorId: newPost.authorId });
    } catch (err) {
        console.log(err);
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Bleet already exists.' });
        }
        return res.status(500).json({ error: 'An error occurred while Bleeting.' });
    }
};

// const togglePrivate - toggle premium as reference?

const getPosts = async (req, res) => {
    //use req.query.private === 'true' ? A : B or sm
    try {
        const query = {}; //finds all posts
        // const query = { authorId: req.session.account._id }; // finds all Posts by the current user
        // .select('fieldA fieldB')
        // .populate('refField', 'publicFieldA publicFieldB')
        const docs = await Post.find(query)
            .select('content authorId')
            .populate('authorId', 'img username')
            .sort({ _id: -1 })
            .lean().exec();
        return res.json({ posts: docs, account: req.session.account });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error retrieving bleets!' });
    }
};

module.exports = {
    mainFeedPage,
    makePost,
    getPosts,
};