import { render, screen, fireEvent } from '@testing-library/react';
import Login from '../pages/login';
import { useRouter } from 'next/router';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

describe('Login Component', () => {
  it('should render the login form', () => {
    render(<Login />);
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('should show an alert for invalid credentials', () => {
    render(<Login />);
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'wronguser' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrongpassword' } });
    fireEvent.click(screen.getByText('Login'));
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });

  it('should redirect to dashboard on successful login', () => {
    const push = jest.fn();
    useRouter.mockImplementation(() => ({ push }));
    render(<Login />);
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'user' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password' } });
    fireEvent.click(screen.getByText('Login'));
    expect(push).toHaveBeenCalledWith('/dashboard');
  });
});
