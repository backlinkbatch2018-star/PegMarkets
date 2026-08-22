import { SignUp } from "@clerk/nextjs";
import { AuthFrame } from "@/components/account/AuthFrame";

export default function SignUpPage() {
  return <AuthFrame title={<>Keep your<br /><em>reads.</em></>} body="Create an account to save analyses, build watchlists and set alerts. Free reads keep working without one."><SignUp /></AuthFrame>;
}
