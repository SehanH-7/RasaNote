import { Appearance } from 'react-native';

import { applyToPlatform } from '../applyToPlatform';

describe('applyToPlatform on a phone', () => {
  const setColorScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});

  it('gives control back to the phone when System is chosen', () => {
    applyToPlatform('system', 'dark');
    expect(setColorScheme).toHaveBeenLastCalledWith('auto');
  });

  it('sets the chosen theme', () => {
    applyToPlatform('dark', 'dark');
    expect(setColorScheme).toHaveBeenLastCalledWith('dark');
  });
});
