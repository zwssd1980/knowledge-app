import { render, screen, fireEvent } from '@testing-library/react';
import Dashboard from '../pages/dashboard';
import Note from '../pages/note/[id]';
import NewNote from '../pages/note/new';
import { useRouter } from 'next/router';

// Mock react-quill
jest.mock('react-quill', () => {
  return function MockReactQuill(props) {
    return (
      <div data-testid="quill-editor">
        <input 
          type="text" 
          value={props.value || ''} 
          onChange={(e) => props.onChange && props.onChange(e.target.value)}
          placeholder={props.placeholder}
        />
      </div>
    );
  };
});

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

// Mock next/dynamic
jest.mock('next/dynamic', () => (fn) => {
  const Component = fn();
  return Component;
});

describe('Notes CRUD Operations', () => {
  it('should render the dashboard with notes', () => {
    render(<Dashboard />);
    expect(screen.getByText('Notes Dashboard')).toBeInTheDocument();
    // Add more assertions to check if notes are rendered
  });

  it('should create a new note', () => {
    const push = jest.fn();
    useRouter.mockImplementation(() => ({ push }));
    render(<NewNote />);
    fireEvent.change(screen.getByPlaceholderText('Enter note content'), { target: { value: 'New note content' } });
    fireEvent.click(screen.getByText('Save'));
    expect(push).toHaveBeenCalledWith('/dashboard');
    // Add more assertions to check if the note is created
  });

  it('should update an existing note', () => {
    const push = jest.fn();
    useRouter.mockImplementation(() => ({ push }));
    render(<Note />);
    fireEvent.change(screen.getByPlaceholderText('Edit note content'), { target: { value: 'Updated note content' } });
    fireEvent.click(screen.getByText('Save'));
    expect(push).toHaveBeenCalledWith('/dashboard');
    // Add more assertions to check if the note is updated
  });

  it('should delete a note', () => {
    const push = jest.fn();
    useRouter.mockImplementation(() => ({ push }));
    render(<Note />);
    fireEvent.click(screen.getByText('Delete'));
    expect(push).toHaveBeenCalledWith('/dashboard');
    // Add more assertions to check if the note is deleted
  });
});
