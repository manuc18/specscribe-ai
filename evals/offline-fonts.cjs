// Supply local CSS for every next/font/google URL during browser tests.
module.exports = new Proxy({}, {
  get: () => "@font-face { font-family: Inter; src: local(Arial); }",
});
