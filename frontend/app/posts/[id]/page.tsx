import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { PostDetailView } from "@/app/posts/[id]/_components/post-detail-view";
import { TopAppBar } from "@/app/_components/top-app-bar";

interface PostPageProps {
  params: Promise<{ id: string }>;
}

export default async function PostPage({ params }: PostPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const { id } = await params;

  return (
    <div className="bg-background min-h-screen">
      <TopAppBar username={session.user.username} />
      <PostDetailView id={id} />
    </div>
  );
}
