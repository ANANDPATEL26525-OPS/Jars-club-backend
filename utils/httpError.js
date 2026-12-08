// Create an Error carrying an HTTP status code for the controller to map.
const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

module.exports = httpError;
