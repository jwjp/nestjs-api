import { missingEmailSettings } from './email-settings';

describe('missingEmailSettings', () => {
  it('names each unset address and what stops working', () => {
    expect(
      missingEmailSettings({ PASSWORD_RESET_URL: 'https://app.example.com' }),
    ).toEqual(['PUBLIC_BASE_URL is not set; verification emails are refused']);
    expect(missingEmailSettings({ PUBLIC_BASE_URL: '' })).toHaveLength(2);
  });

  it('is silent when both are set', () => {
    expect(
      missingEmailSettings({
        PUBLIC_BASE_URL: 'https://api.example.com',
        PASSWORD_RESET_URL: 'https://app.example.com/reset',
      }),
    ).toEqual([]);
  });
});
