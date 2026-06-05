import * as evaluateModel from '../../models/evaluate/index.ts';
import * as usersModel from '../../models/users/index.ts';
import type { UUID } from 'crypto';
import type { NotificationType, ChannelType, RegionType } from '../../config/db.types.ts';
import { isMarketingPushNotifications, checkQuietHours } from '../../utils/notifications.ts';

type EvaluateNotificationParams = {
    userId: UUID;
    notificationType: NotificationType;
    channelType: ChannelType;
    regionType: RegionType;
    datetime: string;
};

type EvaluateNotificationResponse = Promise<{
    decision: boolean;
    reason: string | null;
}>;

export const evaluateNotification = async ({ userId, notificationType, channelType, regionType, datetime }: EvaluateNotificationParams): EvaluateNotificationResponse => {
    if (isMarketingPushNotifications(notificationType, channelType)) {
        const quietHours = await usersModel.getQuietHours(userId);
        if (quietHours) {
            const { start_time, end_time } = quietHours;

            if (checkQuietHours(datetime, start_time, end_time)) {
                return { decision: false, reason: 'quiet_hours' };
            }
        }
    }

    const { decision, reason } = await evaluateModel.evaluateNotification({ userId, notificationType, channelType, regionType });

    return { decision, reason };
};