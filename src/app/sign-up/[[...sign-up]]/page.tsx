import { SignUp } from "@clerk/nextjs";
import { AuthFrame } from "@/components/account/AuthFrame";

export default function SignUpPage() {
  return <AuthFrame title={<>Keep your<br /><em>reads.</em></>} body="Create a free account to run three analyses a day, save them, build watchlists and set alerts."><SignUp /></AuthFrame>;
}
