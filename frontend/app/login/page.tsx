import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { BrandLogo } from "@/components/brand-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AuthBackground } from "@/app/login/_components/auth-background";
import { LoginForm } from "@/app/login/_components/login-form";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-4">
      <AuthBackground />
      <Card className="relative z-10 w-full max-w-[420px] rounded-xl p-6 shadow-lg md:p-8">
        <CardHeader className="items-center text-center">
          <BrandLogo className="mb-4" />
          <CardTitle className="text-2xl md:text-3xl">Welcome back</CardTitle>
          <CardDescription>Sign in to access posts</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
