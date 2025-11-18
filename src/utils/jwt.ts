import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'supersecret';

export function signJWT(payload: any, expiresIn = '1d') {
  return jwt.sign(payload, SECRET, { expiresIn });
}

export function verifyJWT(token: string) {
  return jwt.verify(token, SECRET);
}
