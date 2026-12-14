const models = require('../models');
const Account = models.Account;

const loginPage = (req, res) => {
  return res.render('login');
};

const profilePage = (req, res) => {
    return res.render('profile');
};

const getProfile = async (req, res) => {
    try {
        const account = await Account.findById(req.session.account._id).lean().exec();
        console.log("account found:\n", req.session.account);
        req.session.account = Account.toAPI(account);
        // return res.json({redirect: '/profile'}); // although we're using a url route to do something, stay on the profile page
        return res.status(200).json(req.session.account); // send the safe version
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error retrieving account information. Please contact support.' });
    }
};


const logout = (req, res) => {
  req.session.destroy(); // call this on logout so server knows they are no longer logged in
  return res.redirect('/');
};


const login = (req, res) => {
  const username = `${req.body.username}`;
  const pass = `${req.body.pass}`;

  if (!username || !pass) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  return Account.authenticate(username, pass, (err, account) => {
    if (err || !account) {
      return res.status(401).json({ error: 'Wrong username or password!' });
    }

    req.session.account = Account.toAPI(account);

    return res.status(200).json({ redirect: '/feed' });
  });
};


const signup = async (req, res) => {
  const username = `${req.body.username}`;
  const displayname = `${req.body.displayname}`;
  const pass = `${req.body.pass}`;
  const pass2 = `${req.body.pass2}`;

  if (!username || !displayname || !pass || !pass2) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  if (pass !== pass2) {
    return res.status(400).json({ error: 'Passwords do not match!' });
  }

  try {
    const hash = await Account.generateHash(pass);
    const newAccount = new Account({ username, displayname, password: hash });
    await newAccount.save();
    req.session.account = Account.toAPI(newAccount);
    return res.json({ redirect: '/feed' });
  } catch (err) {
    console.log(err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Username already in use!' });
    }
    return res.status(500).json({ error: 'An error occurred!' });
  }
};


const changePassword = async (req, res) => {
  const username = req.session.account.username;
  const oldPass = req.body.oldPass;
  const newPass = req.body.newPass;


  console.log("current req.session.account", req.session.account);

  if (!oldPass || !newPass) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  // check if password entered (oldPass) is their current password
  // const authenticate = await Account.authenticate(username, oldPass, (err, account) => {
    // third param here is an anonymous callback fxn
  return Account.authenticate(username, oldPass, async (err, account) => {
    if (err || !account){
      if(!err){
        return res.status(401).json({ error: "Wrong password or account not found"});
      }
      return res.status(500).json({ error: "Something went wrong"});
    }

    // if nothing wrong, continue
    // try to save newPass
    try {      
      const hash = await Account.generateHash(newPass); // hash newPass
      account.password = hash; // add to temp copy
      await account.save(); // save temp copy in memory to Mongoose as Mongoose object
  
      // on success
      console.log(`Your password has been updated to ${newPass}`); // TODO remove after dev - still unsafe
      return res.status(200).json({ message: `Your password has been updated` });
      // we don't need to redirect on success - Mongoose has already saved everything we need, 
      // and we don't need to display any of it (unlike the logic of adding a post and
      // then refreshing the list of current posts)
    } catch (errFromTryBlock) {
      // on error
      console.log(errFromTryBlock);
      return res.status(500).json({ error: 'A server error occurred!' });
    }
  });

  // findById - note
  // Account.authenticate returns our profile Mongoose obj already
  // const account = await Account.findById(req.session.account._id).exec(); // don't use lean() - we want to send back a full Mongo obj!

  // what to do on success - notes
  // return res.status(200).json({message: 'test successful', data: {newPass}});
  // on success we don't need to send a 200, we actually want to redirect!
  // otherwise, someone could refresh this page and resubmit their "change password" request over and over again...
  // that's why we say:
  // return res.json({ redirect: '/profile' });
};


const togglePremium = async (req, res) => {
  try {
    const account = await Account.findById(req.session.account._id).exec();
    // console.log("account found:\n", req.session.account);
    account.isPremium = !account.isPremium; // alter the copy in memory
    await account.save(); // save that to the DB
    // on success
    return res.status(200).json({ message: `Your account is now ${account.isPremium ? "Premium" : "Basic"}.` });
    // redirect on success forces whole page reload - look into this vs props.reload, if
    // you want to add a premium tag to the screen / display premium status on profile page
  } catch (errFromTryBlock) {
    // on error
    console.log(errFromTryBlock);
    return res.status(500).json({ error: 'A server error occurred.' });
  }
};



module.exports = {
  loginPage,
  profilePage,
  getProfile,
  login,
  logout,
  signup,
  changePassword,
  togglePremium
};