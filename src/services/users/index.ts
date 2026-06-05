import type { UUID } from 'crypto';
import * as usersModel from '../../models/users/index.ts';
import type { NotificationType, ChannelType } from '../../config/db.types.ts';

export const getUserPreferences = async (userId: UUID) => {
    const notifications = await usersModel.getIndividualNotificationPrefereances(userId);
    const quietHours = await usersModel.getQuietHours(userId);

    return { notifications, quietHours };
};

type UpdateUserPreferencesParams = {
    userId: UUID;
    payload: {
        notifications: {
            notificationType: NotificationType;
            channelType: ChannelType;
            allowed: boolean;
        }[];
        quietHours: {
            startTime: string;
            endTime: string;
            GMT_offset: number;
        };
    };
};

export const updateUserPreferences = async ({
    userId,
    payload: { notifications, quietHours }
}: UpdateUserPreferencesParams) => {
    await usersModel.setIndividualNotificationPrefereances({
        userId,
        notifications,
    });
    await usersModel.setQuietHours({ userId, quietHours });
};