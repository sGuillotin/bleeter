const controllers = require('./controllers');
const mid = require('./middleware');

const router = (app) => {
    // why not just require them all to be secure? it seems like that's best practice
    app.get('/getPosts', mid.requiresLogin, controllers.Post.getPosts);
    app.get('/getProfile', mid.requiresLogin, controllers.Account.getProfile);

    app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);
    
    app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);
    
    app.get('/logout', mid.requiresLogin, controllers.Account.logout);
    
    app.get('/feed', mid.requiresLogin, controllers.Post.mainFeedPage);
    app.get('/posts', mid.requiresLogin, controllers.Post.myPostsPage);
    app.post('/feed', mid.requiresLogin, controllers.Post.makePost);
    
    app.get('/profile', mid.requiresSecure, mid.requiresLogin, controllers.Account.profilePage);
    //      profile now requires secure for changePassword to be secure
    app.post('/changePassword', mid.requiresSecure, mid.requiresLogin, controllers.Account.changePassword);
    app.post('/togglePremium', mid.requiresSecure, mid.requiresLogin, controllers.Account.togglePremium);
    //      this now also requires secure bc of changePassword

    app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);


    // 404 route - better than app.get('*'), catches all POTS/GET endpoints
    app.use(controllers.notFound.notFound);
};

module.exports = router;