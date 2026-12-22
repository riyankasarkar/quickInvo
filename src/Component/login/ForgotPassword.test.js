import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../firebase';
import ForgotPassword from './ForgotPassword';
import Login from './Login';

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ to, children, ...rest }) => (
      <a href={typeof to === 'string' ? to : '#'} {...rest}>
        {children}
      </a>
    ),
    useNavigate: () => jest.fn(),
  }),
  { virtual: true }
);

jest.mock('firebase/auth', () => ({
  sendPasswordResetEmail: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  sendEmailVerification: jest.fn(),
  getAuth: jest.fn(() => ({})),
}));

jest.mock('../../firebase', () => ({
  auth: { name: 'mock-auth' },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test('Login page renders Forgot Password link pointing to /forgot-password', () => {
  render(<Login />);
  const link = screen.getByRole('link', { name: /forgot password\?/i });
  expect(link).toBeInTheDocument();
  expect(link).toHaveAttribute('href', '/forgot-password');
});

test('ForgotPassword renders form elements and Back to Login link', () => {
  render(<ForgotPassword />);
  expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument();
  const backLink = screen.getByRole('link', { name: /back to login/i });
  expect(backLink).toBeInTheDocument();
  expect(backLink).toHaveAttribute('href', '/login');
});

test('validates empty email and invalid email format without calling Firebase', async () => {
  render(<ForgotPassword />);
  const button = screen.getByRole('button', { name: /send reset link/i });

  fireEvent.click(button);
  expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
  expect(sendPasswordResetEmail).not.toHaveBeenCalled();

  fireEvent.change(screen.getByPlaceholderText('Email'), {
    target: { value: 'not-an-email' },
  });
  fireEvent.click(button);
  expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
  expect(sendPasswordResetEmail).not.toHaveBeenCalled();
});

test('trims whitespace, shows loading state, and shows neutral success message', async () => {
  let resolvePromise;
  sendPasswordResetEmail.mockImplementation(
    () => new Promise((resolve) => { resolvePromise = resolve; })
  );

  render(<ForgotPassword />);
  fireEvent.change(screen.getByPlaceholderText('Email'), {
    target: { value: '  user@example.com  ' },
  });
  fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));

  expect(screen.getByRole('button', { name: /sending\.\.\./i })).toBeDisabled();
  expect(sendPasswordResetEmail).toHaveBeenCalledWith(auth, 'user@example.com');

  await act(async () => {
    resolvePromise();
  });

  expect(
    await screen.findByText(/if an account exists for this email address/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/check your inbox and spam folder/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Email')).toHaveValue('');
});

test('shows the same neutral success message for auth/user-not-found', async () => {
  sendPasswordResetEmail.mockRejectedValue({ code: 'auth/user-not-found' });

  render(<ForgotPassword />);
  fireEvent.change(screen.getByPlaceholderText('Email'), {
    target: { value: 'missing@example.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));

  expect(
    await screen.findByText(/if an account exists for this email address/i)
  ).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test.each([
  ['auth/invalid-email', /enter a valid email address/i],
  ['auth/network-request-failed', /network error/i],
  ['auth/too-many-requests', /too many requests/i],
  ['auth/operation-not-allowed', /currently unavailable/i],
])('handles Firebase error %s properly', async (code, expectedMessage) => {
  const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  sendPasswordResetEmail.mockRejectedValue({ code });

  render(<ForgotPassword />);
  fireEvent.change(screen.getByPlaceholderText('Email'), {
    target: { value: 'user@example.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));

  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent(expectedMessage);
  });
  consoleSpy.mockRestore();
});
