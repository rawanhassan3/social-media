import { languageEnum } from "../enum";

const validationMessages: Record<string, { en: string; ar: string }> = {
  invalidEmail: {
    en: "Please provide a valid email address",
    ar: "يرجى إدخال بريد إلكتروني صحيح"
  },
  fullName: {
    en: "Full name must include first and last name separated by a space",
    ar: "يجب إدخال الاسم الأول واسم العائلة مفصولين بمسافة"
  },
  wrongPhoneNumber: {
    en: "Please enter a valid Egyptian mobile number (e.g. 010xxxxxxxx)",
    ar: "يرجى إدخال رقم هاتف مصري صحيح"
  },
  invalidObjectId: {
    en: "Invalid resource identifier format",
    ar: "صيغة المعرّف غير صحيحة"
  }
};

export const getErrorMessage = (errCode: string, lang: languageEnum): string => {
  const entry = validationMessages[errCode];
  if (!entry) return "Invalid input";
  return lang === languageEnum.ar ? entry.ar : entry.en;
};
