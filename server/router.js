const controllers = require('./controllers');
const mid = require('./middleware');

const router = (app) => {
    // why not just require them all to be secure? it seems like that's best practice
    app.get('/getDomos', mid.requiresLogin, controllers.Domo.getDomos);
    app.get('/getProfile', mid.requiresLogin, controllers.Account.getProfile);

    app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
    app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);
    
    app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);
    
    app.get('/logout', mid.requiresLogin, controllers.Account.logout);
    
    app.get('/feed', mid.requiresLogin, controllers.Domo.mainFeedPage);
    app.post('/feed', mid.requiresLogin, controllers.Domo.makePost);
    
    app.get('/profile', mid.requiresSecure, mid.requiresLogin, controllers.Account.profilePage);
    //      profile now requires secure for changePassword to be secure
    app.post('/changePassword', mid.requiresSecure, mid.requiresLogin, controllers.Account.changePassword);
    app.post('/togglePremium', mid.requiresSecure, mid.requiresLogin, controllers.Account.togglePremium);
    //      this now also requires secure bc of changePassword

    app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
};

module.exports = router;