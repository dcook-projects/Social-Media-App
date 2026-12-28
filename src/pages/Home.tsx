import { useNavigate } from "react-router";

import { useGetUserPosts } from "@/lib/tanstack-query/queries";
import { supabase } from "@/lib/supabaseClient";
import MyCard from "@/components/shared/MyCard";


function Home() {

  const { data: posts, isPending: isLoadingPostsPending, isError } = useGetUserPosts();

  if(isLoadingPostsPending) return <h2>Loading posts...</h2>;
  if(isError) return <h2>There was an error loading your posts</h2>;
  if(posts.length === 0) return <h2>You don't have any posts!</h2>;

  console.log(posts);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center">
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <MyCard>
              <p>{post.content}</p>
              {post.image_paths?.map((path: string) => (
                <img
                  key={path}
                  src={supabase.storage.from("Posts").getPublicUrl(path).data.publicUrl}
                />
              ))}
            </MyCard>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default Home;