import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logoutReporter } from "../auth-actions";
import PasswordForm from "./PasswordForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Új jelszó – TechALARM" };

export default async function NewPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/belepes");
  if (user.app_metadata?.must_change_password !== true) redirect("/");
  return (
    <>
      <h1>Állíts be új jelszót</h1>
      <p className="lead">Az admin visszaállította a jelszavadat egy ideiglenes jelszóra. Folytatás előtt adj meg egy újat, amit csak te ismersz.</p>
      <PasswordForm />
      <form action={logoutReporter} style={{ marginTop: 12 }}>
        <button type="submit" className="linklike">Kilépés</button>
      </form>
    </>
  );
}
