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

    return res.json({ redirect: '/maker' });
  });
};


const signup = async (req, res) => {
  const username = `${req.body.username}`;
  const pass = `${req.body.pass}`;
  const pass2 = `${req.body.pass2}`;

  if (!username || !pass || !pass2) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  if (pass !== pass2) {
    return res.status(400).json({ error: 'Passwords do not match!' });
  }

  try {
    const hash = await Account.generateHash(pass);
    const newAccount = new Account({ username, password: hash });
    await newAccount.save();
    req.session.account = Account.toAPI(newAccount);
    return res.json({ redirect: '/maker' });
  } catch (err) {
    console.log(err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Username already in use!' });
    }
    return res.status(500).json({ error: 'An error occurred!' });
  }
};


const changePassword = async (req, res) => {
  const username = `${req.body.username}`;
  const oldPass = `${req.body.pass2}`;
  const newPass = `${req.body.newPass}`;


  console.log("current account logged in, according to login()", req.session.account);

  // return res.status(200).json({message: 'test successful', data: {newPass}});
  // on success we don't need to send a 200, we actually want to redirect!
  // otherwise, someone could refresh this page and resubmit their "change password" request over and over again...
  return res.json({ redirect: '/profile' });



    try {
        const query = { authorId: req.session.account._id };
        await Domo.updateMany(query, { $inc: { level: 1 } }).exec();
        return res.status(200).json({ message: 'All Domos leveled up!' });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error leveling up domos!' });
    }






  if (!username || !pass || !pass2) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  if (pass !== pass2) {
    return res.status(400).json({ error: 'Passwords do not match!' });
  }

  try {
    const hash = await Account.generateHash(pass);
    const newAccount = new Account({ username, password: hash });
    await newAccount.save();
    req.session.account = Account.toAPI(newAccount);
    return res.json({ redirect: '/maker' });
  } catch (err) {
    console.log(err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Username already in use!' });
    }
    return res.status(500).json({ error: 'An error occurred!' });
  }
};



module.exports = {
  loginPage,
  profilePage,
  getProfile,
  login,
  logout,
  signup,
  changePassword
};