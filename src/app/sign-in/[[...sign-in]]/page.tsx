import { SignIn } from "@clerk/nextjs";
import { AuthFrame } from "@/components/account/AuthFrame";

export default function SignInPage() {
  return <AuthFrame title={<>Welcome<br /><em>back.</em></>} body="Sign in for saved history, watchlists and alerts. Analysis never requires an account."><SignIn /></AuthFrame>;
}
