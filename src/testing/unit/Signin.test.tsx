import Signin from "@/auth/forms/SigninForm";
import * as api from "@/lib/supabase/api";
import { renderWithProviders } from "@/testing/test-utils";

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, vi } from "vitest";

describe("Sign in functionality", () => {
    test("Sign in with valid input", async () => {
        const mockSignin = vi.spyOn(api, "signUserIn");
        const user = userEvent.setup();

        const email = "qw@qw.net";
        const password = "qqqqqqqqqqqq";

        renderWithProviders(<Signin />);

        const button = screen.getByRole("button");

        await user.type(screen.getByLabelText(/email/i), email);
		await user.type(screen.getByLabelText(/password/i), password);

        await user.click(button);

        expect(mockSignin).toHaveBeenCalledOnce();
    })

    test("Sign in with malformed input", async () => {
        const mockSignIn = vi.spyOn(api, "signUserIn");
        const user = userEvent.setup();

        const email = "42";
        const password = "42";

        renderWithProviders(<Signin />);

        const button = screen.getByRole("button");

        await user.type(screen.getByLabelText(/email/i), email);
		await user.type(screen.getByLabelText(/password/i), password);

        await user.click(button);

        expect(mockSignIn).not.toHaveBeenCalled();
        await expect(mockSignIn).rejects.toThrow();

        //check for zod validation error messages
        expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument();
		expect(await screen.findByText(/password must be at least 12 characters/i)).toBeInTheDocument();
    });

    test ("Sign in with invalid input", async () => {
        const mockSignIn = vi.spyOn(api, "signUserIn");
        const user = userEvent.setup();

        const email = "ytru@utre.com";
        const password = "AbcDefghIjkl";

        renderWithProviders(<Signin />);

        const button = screen.getByRole("button");

        await user.type(screen.getByLabelText(/email/i), email);
		await user.type(screen.getByLabelText(/password/i), password);

        await user.click(button);

        await expect(mockSignIn).rejects.toThrow();
    });
});