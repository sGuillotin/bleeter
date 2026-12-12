const models = require('../models');
const Domo = models.Domo;

const mainFeedPage = async (req, res) => {
    return res.render('app');
};

const makePost = async (req, res) => {
    if (!req.body.content) {
        return res.status(400).json({ error: 'text is required, apparently.' });
    }

    const domoData = {
        content: req.body.content,
        authorId: req.session.account._id,
        // TODO store author username+pfp here so we can easily display them
    };

    try {
        const newDomo = new Domo(domoData);
        await newDomo.save();
        console.log({ content: newDomo.content, authorId: newDomo.authorId });
        return res.status(201).json({ content: newDomo.content, authorId: newDomo.authorId });
    } catch (err) {
        console.log(err);
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Bleet already exists.' });
        }
        return res.status(500).json({ error: 'An error occurred while Bleeting.' });
    }
};

const getDomos = async (req, res) => {
    try {
        const query = { authorId: req.session.account._id };
        const docs = await Domo.find(query).select('content').lean().exec();
        return res.json({ domos: docs, account: req.session.account });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error retrieving bleets!' });
    }
};

module.exports = {
    mainFeedPage,
    makePost,
    getDomos,
};