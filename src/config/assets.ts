export const childPhoto = require('../../assets/child.jpg');

// שים את תמונת המשפחה ב-assets/family.jpg (אותה תמונה לשני הלבבות)
export const familyPhoto = require('../../assets/family.jpg');
export const dadPhoto = familyPhoto;
export const momPhoto = familyPhoto;

export const backgroundPlaylist = [
  require('../../assets/audio/song1.mp3'),
  require('../../assets/audio/song2.mp3'),
] as const;

export const DRIVER_NAME = 'אבינועם';
export const DAD_NAME = 'אבא';
export const MOM_NAME = 'אמא';

export const CHEER_MESSAGES = [
  'כל הכבוד!',
  'יופי!',
  'אלוף!',
  'וואו!',
  'מדהים!',
  'כל הכבוד אבינועם!',
] as const;

export const BANANA_CHEERS = ['בננה טעימה! 🍌', 'יומי! 🍌', 'טעים!'] as const;

export const HEART_CHEERS = {
  dad: ['אבא! ❤️', 'אהבה לאבא!', 'היי אבא!'],
  mom: ['אמא! ❤️', 'אהבה לאמא!', 'היי אמא!'],
} as const;

export const MILESTONE_MESSAGES = [
  '🏆 מירוץ מנצח!',
  '🌟 אתה הכי טוב!',
  '🎉 אלוף העולם!',
  '👑 מלך הכביש!',
] as const;
