import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import apiClient from '../../api/client';
import PartnerLanding from '../../pages/PartnerLanding';

afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
});

it('keeps the chosen language when opening the application', () => {
    render(<MemoryRouter><PartnerLanding /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'සිංහල' }));
    expect(screen.getByRole('link', { name: 'Partner කෙනෙකු වන්න' })).toHaveAttribute('href', '/apply?lang=si');
});

it('submits the name and password only after opening the verification link', async () => {
    const token = 'a'.repeat(43);
    window.history.replaceState(null, '', `/apply?name=1#token=${token}`);
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { data: { alreadyPending: false } } });
    render(<MemoryRouter initialEntries={['/apply?name=1']}><PartnerLanding application /></MemoryRouter>);
    expect(window.location.hash).toBe('');
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Applicant' } });
    fireEvent.change(screen.getByLabelText('Partner Portal password'), { target: { value: 'test-portal-password' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'test-portal-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit application' }));
    expect(await screen.findByRole('heading', { name: 'Application submitted' })).toBeVisible();
    expect(post).toHaveBeenCalledWith('/partner/auth/application/submit', {
        token, password: 'test-portal-password', full_name: 'Test Applicant',
    });
});
