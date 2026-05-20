import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { PostsView } from "@/app/_components/posts-view";
import { TopAppBar } from "@/app/_components/top-app-bar";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="bg-background min-h-screen">
      <TopAppBar username={session.user.username} />
      <PostsView />
    </div>
  );
}
