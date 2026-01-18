import { auth, signIn, signOut } from "@/auth"
import { Button } from "@/components/ui/button"
 
export default async function SignInOut() {
  const session = await auth();

  if (session) {
    // 認証済みの場合
    return (
      <form
        action={async () => {
          "use server";
          await signOut();
        }}
      >
        <Button type="submit">Sign Out</Button>
      </form>
    );
  } else {
    // 未認証の場合
    return (
      <form
        action={async () => {
          "use server";
          await signIn("google");
        }}
      >
        <Button type="submit">Sign In with Google</Button>
      </form>
    );
  }
}