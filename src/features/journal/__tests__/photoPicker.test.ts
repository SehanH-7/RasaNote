import * as ImagePicker from 'expo-image-picker';

import { pickPhoto } from '../photoPicker';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const picker = jest.mocked(ImagePicker);

const answerPermission = (granted: boolean, canAskAgain = true) =>
  picker.requestCameraPermissionsAsync.mockResolvedValue({
    granted,
    canAskAgain,
    expires: 'never',
    status: (granted ? 'granted' : 'denied') as ImagePicker.PermissionStatus,
  });

const photo = { uri: 'file:///cache/photo.jpg', width: 4, height: 3 };

beforeEach(() => jest.resetAllMocks());

it('asks for permission before opening the camera', async () => {
  answerPermission(true);
  picker.launchCameraAsync.mockResolvedValue({ canceled: false, assets: [photo] });

  expect(await pickPhoto('camera')).toEqual({ type: 'picked', uri: photo.uri });
});

it.each([true, false])('keeps the camera closed when denied (ask again: %s)', async (again) => {
  answerPermission(false, again);

  expect(await pickPhoto('camera')).toEqual({ type: 'denied', canAskAgain: again });
  expect(picker.launchCameraAsync).not.toHaveBeenCalled();
});

it('opens the gallery without asking for any permission', async () => {
  picker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [photo] });

  expect(await pickPhoto('gallery')).toEqual({ type: 'picked', uri: photo.uri });
  expect(picker.requestCameraPermissionsAsync).not.toHaveBeenCalled();
});

it('reports when the user cancels', async () => {
  picker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null });

  expect(await pickPhoto('gallery')).toEqual({ type: 'cancelled' });
});

it('fails when the phone has no camera app', async () => {
  answerPermission(true);
  picker.launchCameraAsync.mockRejectedValue(new Error('No activity'));

  await expect(pickPhoto('camera')).rejects.toThrow('No activity');
});
