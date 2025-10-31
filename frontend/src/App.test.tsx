// Assisted with claude code
import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders login page by default', () => {
  render(<App />);
  // Should redirect to login page
  const loginHeading = screen.getByText(/login/i);
  expect(loginHeading).toBeInTheDocument();
});

test('renders without crashing', () => {
  render(<App />);
});
