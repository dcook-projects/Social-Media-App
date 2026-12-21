import CreatePost from "@/pages/CreatePost";
import { createPost } from "@/lib/supabase/api";
import { renderWithProviders } from "../test-utils";
import { MAX_FILES, MAX_FILE_SIZE, PostValidation } from "@/lib/validation";

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { toast } from "sonner";



vi.mock("@/lib/supabase/api", async () => {
    const originals = await vi.importActual("@/lib/supabase/api");

    return {
        ...originals,
        createPost: vi.fn(),
    }
});

vi.mock("@/context/AuthContext", () => {
    return {
        AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
        useUserContext: () => ({ user: { id: "user-1" } }),
    }
})

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// necessary to test file previews
beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-preview');
    URL.revokeObjectURL = vi.fn(); 
});

describe("Create post functionality", () => {
    test("create a post with valid input", async () => {
        vi.mocked(createPost).mockResolvedValue({} as any);
        
        const queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
        })
        const user = userEvent.setup();
    
        render(
            <MemoryRouter initialEntries={["/create-post"]}>
                <QueryClientProvider client={queryClient}>
                    <Routes>
                        <Route path="create-post" element={<CreatePost />} />
                        <Route path="/" element ={<h1>This is the home page</h1>} />
                    </Routes>
                </QueryClientProvider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText(/post/i), "Test caption");

        const file = new File(['dog sleeping'], "dog.png", {
            type: "image/png",
        });
        const fileUpload = screen.getByLabelText(/file/i);
        await user.upload(fileUpload, file);

        const preview = await screen.findByRole("img");
        expect(preview).toHaveAttribute('src', 'blob:mock-preview');

        const button = screen.getByRole("button", { name: /submit/i });
        expect(button).toHaveAttribute('type', 'submit');
        await user.click(button);

        await waitFor(() => expect(createPost).toHaveBeenCalled());
        expect(createPost).toHaveBeenCalledWith(
            expect.objectContaining({ body: "Test caption", file: [file] }),
            "user-1",
        )
        expect(await screen.findByRole('heading', { name: /this is the home page/i})).toBeInTheDocument();
    });

    test("attempt to create a post with an invalid file type", async () => {
        // applyAccept: false allows uploading files that do not match the accept attribute
        const user = userEvent.setup({ applyAccept: false });
        renderWithProviders(<CreatePost />);

        const tiffImage = new File(["bad-image"], "bad-image.tiff", { type: "image/tiff" });
        await user.upload(screen.getByLabelText(/file/i), tiffImage);

        // need to wait for something before testing for a negative assertion
        await waitFor(() => expect(toast.error).toHaveBeenCalled());

        expect(screen.queryByRole("img")).not.toBeInTheDocument();
        expect(screen.getByText(/0\/8/)).toBeInTheDocument();
    });

    test("attempt to create a post with an empty body", async () => {
        const user = userEvent.setup({ applyAccept: false });
        renderWithProviders(<CreatePost />);

        // click the button with no input
        const button = screen.getByRole("button", { name: /submit/i });
        await user.click(button);

        expect(await screen.findByText(/post must have at least 1 character/i)).toBeInTheDocument();
        expect(createPost).not.toHaveBeenCalled();
    });

    test("attempt to create a post with over 500 characters", async () => {
        const user = userEvent.setup();
        renderWithProviders(<CreatePost />);

        const textWall = "s".repeat(501);
        
        /* 
         * click in the post area and paste so that RTL doesn't simulate every
         * keystroke in the text wall
         */
        await user.click(screen.getByLabelText(/post/i));
        await user.paste(textWall);

        const button = screen.getByRole("button", { name: /submit/i });
        await user.click(button);

        expect(await screen.findByText(/posts have a maximum of 500 characters/i)).toBeInTheDocument();
        expect(createPost).not.toHaveBeenCalled();
    });

    test("attempt to create a post with too many files", async () => {
        const user = userEvent.setup({ applyAccept: false });
        renderWithProviders(<CreatePost />);

        await user.type(screen.getByLabelText(/post/i), "Test caption");

        const tooManyFiles = MAX_FILES + 1;
        const files = new Array<File>(tooManyFiles);
        for(let i = 0; i < tooManyFiles; i++) {
            files[i] = new File([`file-${i}`], `image${i}.png`, { type: "image/png" });
        }

        await user.upload(screen.getByLabelText(/file/i), files);

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/maximum of 8 files/i)));
        expect(screen.getAllByRole("img")).toHaveLength(8);
    });

    test("attempt to create a post with a too large file", async () => {
        const bigFile = new File([new Uint8Array(MAX_FILE_SIZE + 1)], "big.png", { type: "image/png" });
        expect(PostValidation.safeParse({ body: "test", file: [bigFile] }).success).toBe(false);
    });
});