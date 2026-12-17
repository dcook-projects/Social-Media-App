import CreatePost from "@/pages/CreatePost";
import * as api from "@/lib/supabase/api";
import { renderWithProviders } from "@/testing/test-utils";
// import { AuthProvider } from "@/context/AuthContext";
// import Home from "@/pages/Home";
import { createPost } from "@/lib/supabase/api";

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
// import { MemoryRouter, Routes, Route } from "react-router";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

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

// necessary to test file previews
beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-preview');
    URL.revokeObjectURL = vi.fn();
   
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("Create post functionality", () => {
    test("create a post with valid input", async () => {    
        const user = userEvent.setup();
    
        renderWithProviders(<CreatePost />);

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
        // expect(await screen.findByRole('heading', { name: /this is the home page/i}));
    });
});