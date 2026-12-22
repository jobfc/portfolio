// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ProjectsPage } from './pages/ProjectsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RoboticsArmPlayground } from './components/playground/RoboticsArmPlayground';

afterEach(() => {
  cleanup();
});

describe('Frontend routes & interactive playground', () => {
  it('filters projects by domain on ProjectsPage', () => {
    render(
      <MemoryRouter initialEntries={['/projects?domain=Robotics']}>
        <Routes>
          <Route path="/projects" element={<ProjectsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Browser Robotics Control Lab')).toBeInTheDocument();
    expect(screen.queryByText('Static Website on Cloud Storage')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText('Static Website on Cloud Storage')).toBeInTheDocument();
  });

  it('renders custom 404 NotFoundPage', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Route not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return home/i })).toHaveAttribute('href', '/');
  });

  it('updates robotic arm end-effector coordinates when preset changes', () => {
    render(<RoboticsArmPlayground />);
    expect(screen.getByText(/3-DOF Planar Robotic Arm/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Full Reach' }));
    expect(screen.getByText('210.6 u')).toBeInTheDocument();
  });
});
