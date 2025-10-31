// debugged a bit with claude
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Signup from './Signup';

// Mock fetch
global.fetch = jest.fn();

const renderSignup = () => {
  return render(
    <BrowserRouter>
      <Signup />
    </BrowserRouter>
  );
};

describe('Signup Component', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  test('renders signup form', () => {
    renderSignup();
    expect(screen.getByText(/create account/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/netid@illinois.edu/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
  });

  test('renders login link', () => {
    renderSignup();
    expect(screen.getByText(/already have an account/i)).toBeInTheDocument();
    expect(screen.getByText(/login here/i)).toBeInTheDocument();
  });

  test('validates illinois.edu email', async () => {
    renderSignup();

    const emailInput = screen.getByPlaceholderText(/netid@illinois.edu/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const signupButton = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(emailInput, { target: { value: 'test@gmail.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });
    fireEvent.click(signupButton);

    await waitFor(() => {
      expect(screen.getByText(/❌ email must be an @illinois.edu address/i)).toBeInTheDocument();
    });

    expect(fetch).not.toHaveBeenCalled();
  });

  test('validates password match', async () => {
    renderSignup();

    const emailInput = screen.getByPlaceholderText(/netid@illinois.edu/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const signupButton = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(emailInput, { target: { value: 'test@illinois.edu' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'differentpassword' } });
    fireEvent.click(signupButton);

    await waitFor(() => {
      expect(screen.getByText(/❌ passwords do not match/i)).toBeInTheDocument();
    });

    expect(fetch).not.toHaveBeenCalled();
  });

  test('validates password length', async () => {
    renderSignup();

    const emailInput = screen.getByPlaceholderText(/netid@illinois.edu/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const signupButton = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(emailInput, { target: { value: 'test@illinois.edu' } });
    fireEvent.change(passwordInput, { target: { value: '12345' } });
    fireEvent.change(confirmPasswordInput, { target: { value: '12345' } });
    fireEvent.click(signupButton);

    await waitFor(() => {
      expect(screen.getByText(/❌ password must be at least 6 characters long/i)).toBeInTheDocument();
    });

    expect(fetch).not.toHaveBeenCalled();
  });

  test('handles successful signup', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Account created successfully!',
        user: { id: 1, email: 'newuser@illinois.edu' }
      })
    });

    renderSignup();

    const emailInput = screen.getByPlaceholderText(/netid@illinois.edu/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const signupButton = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(emailInput, { target: { value: 'newuser@illinois.edu' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });
    fireEvent.click(signupButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5001/api/auth/register',
        expect.objectContaining({
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'newuser@illinois.edu', password: 'password123' })
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText(/✅ account created successfully!/i)).toBeInTheDocument();
    });
  });

  test('handles signup failure (duplicate user)', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: 'An account with this email already exists'
      })
    });

    renderSignup();

    const emailInput = screen.getByPlaceholderText(/netid@illinois.edu/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const signupButton = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(emailInput, { target: { value: 'existing@illinois.edu' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });
    fireEvent.click(signupButton);

    await waitFor(() => {
      expect(screen.getByText(/ an account with this email already exists/i)).toBeInTheDocument();
    });
  });

  test('handles network error', async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    renderSignup();

    const emailInput = screen.getByPlaceholderText(/netid@illinois.edu/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const signupButton = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(emailInput, { target: { value: 'test@illinois.edu' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });
    fireEvent.click(signupButton);

    await waitFor(() => {
      expect(screen.getByText(/❌ failed to connect to server/i)).toBeInTheDocument();
    });
  });

  test('requires all fields', () => {
    renderSignup();
    const emailInput = screen.getByPlaceholderText(/netid@illinois.edu/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);

    expect(emailInput).toHaveAttribute('required');
    expect(passwordInput).toHaveAttribute('required');
    expect(confirmPasswordInput).toHaveAttribute('required');
  });
});
