import type { UUID } from 'crypto';
import * as usersModel from '../../models/users/index.ts';
import type { NotificationType, ChannelType } from '../../config/db.types.ts';

export const getUserPreferences = async (userId: UUID) => {
    const notifications = await usersModel.getIndividualNotificationPrefereances(userId);

    return { notifications };
};

type UpdateUserPreferencesParams = {
    userId: UUID;
    payload: {
        notifications: {
            notificationType: NotificationType;
            channelType: ChannelType;
            allowed: boolean;
        }[];
    };
};

export const updateUserPreferences = async ({
    userId,
    payload: { notifications }
}: UpdateUserPreferencesParams) => {
    await usersModel.setIndividualNotificationPrefereances({
        userId,
        notifications,
    });
};