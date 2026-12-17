export type NewUser = {
	email: string;
	username: string;
	password: string;
};

export type CompleteUser = {
	id: string;
	username: string;
    bio: string;
};

export type NewPost = {
	body: string;
	file: File[];
	tags?: string;
}