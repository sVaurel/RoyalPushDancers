export const isAdmin = (pw) => Boolean(pw) && pw === process.env.ADMIN_PASSWORD;
