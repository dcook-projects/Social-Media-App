import { supabase } from "@/lib/supabaseClient"
import type { NewUser, CompleteUser, NewPost } from "@/types/Types";
import type { User } from "@supabase/supabase-js";


const BUCKET = 'images';

/* Connects to the Supabase API to create a new user in the app and the database */
export async function createUserAccount(myUser: NewUser) {
  try {
    await checkForSignedInUser();
    await checkIfUsernameExists(myUser.username);

    // call Supabase API function to add a user to the app
    const { error } = await supabase.auth.signUp({
      email: myUser.email,
      password: myUser.password
    });

    if(error)
      throw error;

    // call Supabase API to insert the new user into the database
    const newUser = await insertUserIntoDB({
      username: myUser.username
    });

    return newUser;
  } catch(error) {
    console.error(error);
    throw error;
  }
}

async function checkForSignedInUser() {
  // the call to check if there is already someone signed in 
  const { data: { user } } = await supabase.auth.getUser();

  if(user) {
    throw new Error("There is already a signed in user!");
  }
}

async function checkIfUsernameExists(name: string) {
  // single() ensures that error is not null if select() comes up empty
  const { data } = await supabase
    .from('Users')
    .select('username')
    .eq('username', name)
    .single();

  // name was already found in the database
  if(data) throw new Error("This name is already in the database");

  return;
}

async function insertUserIntoDB(user: {
  username: string
}) {
  // insert the new user into the table and get the returned row
  const { data, error } = await supabase
    .from('Users')
    .insert(user)
    .select();

  if(error) {
    console.error("Could not insert this user into the database");
    return error;
  }

  return data;
}

export async function signUserIn(user: { email: string, password: string }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: user.password
  });

  if(error) {
    console.error(error);
    throw error;
  }

  return data;
}

export async function signUserOut() {
  // local scope only signs the user out on the current session and not on all devices
  const { error } = await supabase.auth.signOut({ scope: 'local' });

  if(error) {
    console.error(error);
    throw error;
  }

  return error;  // this is null on successful sign out
}

export async function getUserDataFromAuthUser(id: string | undefined) {
  const { data, error } = await supabase
    .from('Users')
    .select("*")
    .eq("id", id)
    .single();

  if(error) {
    console.error("Could not fetch the user's data", error.code, error.message, error.details);
    throw error;
  }

  return data;
}

/* 
 * If an error occurred, throw the error, otherwise return the newly inserted
 * row.
 */
export async function createPost(post: NewPost, userId: string) {
  const paths = await uploadImages(post.file, userId);

  const { data, error } = await supabase
    .from('Posts')
    .insert({content: post.body, pictures: post.file, tags: post.tags})
    .select()
    .single();

  // if post creation failed, remove all the images from storage
  if(error) { 
    if(paths.length > 0)
      await supabase.storage
      .from(BUCKET)
      .remove(paths);

    throw error;
  }

  return data;
}

async function uploadImages(files: File[], userId: string) {
  /*
   *  Use allSettled so that we have access to files that need to be removed
   *  in the case that any of them failed to upload.
   */
  const results = await Promise.allSettled(
    files.map(async (file) => {
      // extract the extension of the file, defaulting to .jpg if none exists
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${extension}`;

      // upload to the storage bucket
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type,
          cacheControl: "3600",
          upsert: false,
        });
      
      if(error) throw error;
      return path;
    })
  );

  // find which files uploaded and get the paths of the ones that succeeded
  const intermediateResults = results.filter(r => r.status === "fulfilled");
  const uploaded = intermediateResults.map(result => result.value);

  // if any file upload failed, remove all the ones that succeeded from storage
  if(results.some(result => result.status === "rejected")) {
    if(uploaded.length > 0)
      await supabase.storage
        .from(BUCKET)
        .remove(uploaded);
    
    throw new Error("At least one image failed to upload");
  }

  return uploaded;
}

/*
 * Gets the posts for the home page. CHANGE TO GET ALL FOLLOWERS' POSTS LATER.
 * 
 */
export async function getUserPosts(userId: string) {
  const { data, error } = await supabase
    .from("Posts")
    .select("*")
    .eq("creator", userId)
    .order("created_at", { ascending: false });

  if(error) throw error;
  return data;
}