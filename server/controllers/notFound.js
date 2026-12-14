const notFound = (req, res) => {
  return res.status(404).render('404'); // match .handlebar file name
};

module.exports = {
    notFound
};