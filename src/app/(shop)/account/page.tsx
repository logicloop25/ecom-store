import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { User, Package, ArrowRight } from "lucide-react";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">My Account</h1>

      <div className="mt-8 space-y-6">
        {/* Profile */}
        <div className="rounded-xl border border-border p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">
                {profile?.full_name || "User"}
              </h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <Link
          href="/account/orders"
          className="flex items-center justify-between rounded-xl border border-border p-6 hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-4">
            <Package className="h-5 w-5 text-muted-foreground" />
            <div>
              <h3 className="font-medium">Order History</h3>
              <p className="text-sm text-muted-foreground">
                View your past orders
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground" />
        </Link>
      </div>
    </div>
  );
}
