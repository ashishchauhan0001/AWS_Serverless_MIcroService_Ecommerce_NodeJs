exports.hello = async (event) => {
  return {
    statusCode: 200,
    body: JSON.stringify({
      message: "Hey! Your function executed successfully!",
    }),
  };
};
