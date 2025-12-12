import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Preferences from './Preferences';

// Mock useNavigate
const mockedNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockedNavigate,
}));

// Mock fetch
global.fetch = jest.fn();

describe('Preferences Component', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
    mockedNavigate.mockClear();
  });

  test('renders preferences form', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    render(
      <BrowserRouter>
        <Preferences />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Study Preferences')).toBeInTheDocument();
    });
  });

  test('displays loading state initially', () => {
    (fetch as jest.Mock).mockImplementation(() => new Promise(() => {}));

    render(
      <BrowserRouter>
        <Preferences />
      </BrowserRouter>
    );

    expect(screen.getByText('Loading preferences...')).toBeInTheDocument();
  });

  test('saves preferences successfully', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          study_style: 'visual',
          group_size_pref: 'medium',
        }),
      });

    render(
      <BrowserRouter>
        <Preferences />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Study Preferences')).toBeInTheDocument();
    });

    const saveButton = screen.getByText('Save Preferences');
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText(/saved successfully/i)).toBeInTheDocument();
    });
  });
});


