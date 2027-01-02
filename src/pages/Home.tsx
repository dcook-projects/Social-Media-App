import { useNavigate } from "react-router";

import { useGetUserPosts } from "@/lib/tanstack-query/queries";
import { supabase } from "@/lib/supabaseClient";
import MyCard from "@/components/shared/MyCard";


function Home() {

  const { data: posts, isPending: isLoadingPostsPending, isError } = useGetUserPosts();

  if(isLoadingPostsPending) 
    return <h2 className="flex min-h-svh flex-col items-center justify-center">Loading posts...</h2>;

  if(isError) 
    return <h2 className="flex min-h-svh flex-col items-center justify-center">There was an error loading your posts</h2>;

  if(posts.length === 0) 
    return <h2 className="flex min-h-svh flex-col items-center justify-center">You don't have any posts!</h2>;


  return (
    <main className="flex min-h-svh flex-col items-center justify-center">
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <MyCard>
              <p>{post.content}</p>
              <div className="flex">
                {post.pictures?.map((path: string) => (
                  <img className="rounded-[30px] pt-4 pl-4"
                    key={path}
                    src={supabase.storage.from("images").getPublicUrl(path).data.publicUrl}
                  />
                ))}
              </div>
            </MyCard>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default Home;