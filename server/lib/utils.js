import jwt from "jsonwebtoken"; // Import JWT for token generation

// ------------------- Generate JWT Token ------------------- //
// Takes a userId and signs it with the JWT secret from .env
// Returns a JWT token string that can be used for authentication
export const generateToken = (userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET);
  return token;
};
