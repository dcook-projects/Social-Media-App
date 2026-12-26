import { useMutation, useQuery } from '@tanstack/react-query';
// import type { User } from '@supabase/supabase-js';

import type { NewUser, NewPost } from '@/types/Types'
import {
    createUserAccount,
    getUserDataFromAuthUser,
    signUserIn,
    signUserOut,
    createPost,
    getUserPosts
} from "@/lib/supabase/api";
import { useUserContext } from '@/context/AuthContext';


export function useCreateUserAccount() {
    return useMutation({
        mutationFn: (user: NewUser) => createUserAccount(user),
    });
}

export function useSignInAccount() {
    return useMutation({
        mutationFn: (user: { email: string, password: string}) => signUserIn(user),
    })
}

export function useSignOutAccount() {
    return useMutation({
        mutationFn: signUserOut,
    })
}

export function useGetUserData(id: string | undefined) {
    return useQuery({
        queryKey: ["get_user_by_id", id],
        queryFn: () => getUserDataFromAuthUser(id),
        enabled: !!id,
    })
}

export function useCreatePost() {
    return useMutation({
        mutationFn: ({ post, userId }: { post: NewPost, userId: string }) => createPost(post, userId),
    })
}

export function useGetUserPosts() {
    const { user } = useUserContext();
    const userId = user?.id;

    return useQuery({
        queryKey: ["get_user_posts", userId],
        queryFn: () => getUserPosts(userId!), // the enabled statement ensures there is a user
        enabled: !!userId,
    })
}