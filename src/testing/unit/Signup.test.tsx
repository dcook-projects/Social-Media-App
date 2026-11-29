import Signup from "@/auth/forms/SignupForm";
import * as api from "@/lib/supabase/api";
import { renderWithProviders } from "@/testing/test-utils";

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, vi } from "vitest";


describe("Signup functionality", () => {
	test("Render", () => {
		renderWithProviders(<Signup />);

		expect(screen.getByText(/for a new account/)).toBeInTheDocument();
		expect(screen.getByText(/at least 8 characters/)).toBeInTheDocument();
		expect(screen.getByText(/password/)).toBeInTheDocument();
	});

	test("Textboxes contain proper values", async () => {
		const emailValue = "bademail";
		const usernameValue = "me";
		const passwordValue = "thisthis";
		const confirmPasswordValue = "thisthis";

		renderWithProviders(<Signup />);

		const textboxes = screen.getAllByRole("textbox");

		expect(textboxes.length).toBe(4);

		await userEvent.type(textboxes[0], emailValue);
		expect(textboxes[0]).toHaveValue(emailValue);
		await userEvent.type(textboxes[1], usernameValue);
		expect(textboxes[1]).toHaveValue(usernameValue);
		await userEvent.type(textboxes[2], passwordValue);
		expect(textboxes[2]).toHaveValue(passwordValue);
		await userEvent.type(textboxes[3], confirmPasswordValue);
		expect(textboxes[3]).toHaveValue(confirmPasswordValue);
	});

	test("Mock createUserAccount() with valid input", async () => {
		const mockSignup = vi.spyOn(api, "createUserAccount");
		mockSignup.mockResolvedValue([]);

		const emailValue = "qw@qw.net";
		const usernameValue = "qwerty";
		const passwordValue = "qqqqqqqq";
		const confirmPasswordValue = "qqqqqqqq";

		const user = userEvent.setup();

		renderWithProviders(<Signup />);

		const button = screen.getByRole("button");

		await user.type(screen.getByLabelText(/email/i), emailValue);
		await user.type(screen.getByLabelText(/username/i), usernameValue);
		await user.type(screen.getByLabelText(/^password$/i), passwordValue);
		await user.type(
			screen.getByLabelText(/confirm password/i),
			confirmPasswordValue,
		);

		await userEvent.click(button);

		expect(mockSignup).toHaveBeenCalled();
		await expect(mockSignup.mock.results[0].value).resolves.toEqual([]);
		expect(mockSignup).toHaveBeenCalledWith({
			email: emailValue,
			username: usernameValue,
			password: passwordValue,
			confirmPassword: confirmPasswordValue,
		});
	});

	test("Mock createUserAccount with invalid input", async () => {
		const mockSignup = vi.spyOn(api, "createUserAccount");
		mockSignup.mockRejectedValue(new Error("not called"));

		const emailValue = "a";
		const usernameValue = "m";
		const passwordValue = "q";
		const confirmPasswordValue = "w";

		const user = userEvent.setup();

		renderWithProviders(<Signup />);

		const button = screen.getByRole("button");
	
		await user.type(screen.getByLabelText(/email/i), emailValue);
		await user.type(screen.getByLabelText(/username/i), usernameValue);
		await user.type(screen.getByLabelText(/^password$/i), passwordValue);
		await user.type(
			screen.getByLabelText(/confirm password/i),
			confirmPasswordValue,
		);

		await userEvent.click(button);

		expect(mockSignup).not.toHaveBeenCalled();
		await expect(mockSignup).rejects.toThrow("not called");

		// tests that the zod validation error messages show up
		expect(await screen.findByText(/name must be at least 2 characters./i)).toBeInTheDocument();
		expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument();
		expect(await screen.findByText(/password must be at least 8 characters./i)).toBeInTheDocument();
		expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
	});
});
