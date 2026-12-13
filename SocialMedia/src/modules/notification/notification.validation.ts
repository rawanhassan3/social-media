import { z } from "zod";
import { GF } from "../../common";
import { languageEnum } from "../../common/enum";

export const notificationIdSchema = (lang: languageEnum) =>
  z.object({
    params: z.object({
      notificationId: GF.id(lang)
    })
  });

export const getNotificationsSchema = (lang: languageEnum) =>
  z.object({
    query: z.object({
      page: GF.page(lang).optional(),
      limit: GF.limit(lang).max(50).optional(),
      unreadOnly: GF.stringBool(lang).optional()
    })
  });
