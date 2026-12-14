const models = require('../models');
const Post = models.Post;

const mainFeedPage = async (req, res) => {
    return res.render('app');
};

const myPostsPage = async (req, res) => {
    return res.render('my-posts');
};

const makePost = async (req, res) => {
    if (!req.body.content) {
        return res.status(400).json({ error: 'Text is required, apparently.' });
    }
    // if the content exists, do some stronger checking
    // prevent objects, arrays, and " " (whitespace)
    // "if it's not a string, OR if the string doesn't exist after trimming it"
    else if (typeof req.body.content !== 'string' || !req.body.content.trim()){
        return res.status(400).json({ error: 'Posting error.' });
    }

    const postData = {
        authorId: req.session.account._id,
        content: req.body.content,
        isPrivate: req.body.isPrivate === true // "locks" to true/false
        // save authorId to use .populate later (to fetch pfp, etc)
    };

    try {
        const newPost = new Post(postData);
        await newPost.save();
        console.log({ authorId: newPost.authorId, content: newPost.content, isPrivate: newPost.isPrivate });
        return res.status(201).json({ isPrivate: newPost.isPrivate, content: newPost.content, authorId: newPost.authorId });
    } catch (err) {
        console.log(err);
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Bleet already exists.' });
        }
        return res.status(500).json({ error: 'An error occurred while Bleeting.' });
    }
};

const getPosts = async (req, res) => {
    //use req.query.private === 'true' ? A : B or sm
    try {
        // /getPosts?isPrivate=true --> req.query.isPrivate === 'true'
        // ternary op below: if private filter by A, else filter by Bs
        const query = req.query.isPrivate === 'true' ? { isPrivate: true, authorId: req.session.account._id } : { isPrivate: false };
        console.log("given query", query);
        // {} finds all posts
        // { authorId: req.session.account._id } all posts by the current user
        // find posts where { property: desiredValue }

        // .select('fieldA fieldB')
        // .populate('refField', 'publicFieldA publicFieldB')
        const docs = await Post.find(query)
            .select('content authorId isPrivate')
            .populate('authorId', 'img username displayname')
            .sort({ _id: -1 })
            .lean().exec();
        console.log("found docs", docs);
        return res.json({ posts: docs, account: req.session.account });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error retrieving bleets!' });
    }
};

module.exports = {
    mainFeedPage,
    myPostsPage,
    makePost,
    getPosts,
};