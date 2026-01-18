import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  callbacks: {
    async signIn({ user }) {
      // 許可するメールアドレスのリスト
      const allowedEmails = (process.env.AUTH_ALLOWED_EMAILS || "").split(",");

      // ユーザーのメールアドレスがリストに含まれている場合のみ許可
      if (user.email && allowedEmails.includes(user.email)) {
        return true;
      }

      // 許可しない場合はfalseを返す
      return false;
    },
    jwt({ token, account }) {
      if (account) { // User is available during sign-in
        // console.log("Account", account)
        token.access_token = account.access_token;
      }
      return token;
    },
    session({ session, token }) {
      // console.log("Token", token)
      session.access_token = token.access_token;
      return session;
    },
  },
})