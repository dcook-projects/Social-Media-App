import * as z from "zod";

export const MAX_FILE_SIZE = Math.floor(1.5 * 1024 * 1024);  // max file size is 1.5MB
export const MAX_FILES = 8;
const ALLOWED_TYPES = ["image/jpeg", "image.png", "image/gif", "image/webp", "application/pdf"];

export const SignupValidation = z
	.object({
		username: z
			.string()
			.min(2, { message: "Name must be at least 2 characters." })
			.max(20, { message: "Name must be under 21 characters" })
			.regex(/^[^@#<>\/\\&,\s]+$/, { message: "Names cannot contain whitespace, @, #, <, >, /, \\, &, or a comma" }),
		email: z.email(),
		password: z
			.string()
			.min(12, { message: "Password must be at least 12 characters." })
			.max(25, { message: "Password must be under 26 characters" }),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});

export const SigninValidation = z.object({
	email: z.email(),
	password: z
		.string()
		.min(12, { message: "Password must be at least 12 characters." }),
});

export const PostValidation = z.object({
	body: z
		.string()
		.min(1, { message: "Post must have at least 1 character." })
		.max(500, { message: "Posts have a maximum of 500 characters" }),
	tags: z.string().optional(),
	// file: z
		// .array(z.instanceof(File))
		// .max(MAX_FILES, `Up to ${MAX_FILES} files`)
		// .default([]),
	file: z.custom<File[]>(
		(files) => {
			if(!(Array.isArray(files))) return false;

			files.map(
				(file) => {
					if(!(file instanceof File)) return false;
					if(file.size > MAX_FILE_SIZE) return false;
					if(!(ALLOWED_TYPES.includes(file.type))) return false;
				}
			)

			return true;
		}
	)
	
});
