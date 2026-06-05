import * as evaluateModel from '../../models/evaluate/index.ts';
import * as usersModel from '../../models/users/index.ts';
import type { UUID } from 'crypto';
import type { NotificationType, ChannelType, RegionType } from '../../config/db.types.ts';

type EvaluateNotificationParams = {
    userId: UUID;
    notificationType: NotificationType;
    channelType: ChannelType;
    regionType: RegionType;
    datetime: string;
};

const parseTimeToSeconds = (time: string): number => {
    const [hoursStr, minutesStr, secondsStr = '0'] = time.split(':');

    return (Number(hoursStr) * 3_600) + (Number(minutesStr) * 60) + Number(secondsStr);
};

const checkQuietHours = (dateTime: string, startTime: string, endTime: string): boolean => {
    const date = new Date(dateTime);
    const timeSeconds = (date.getUTCHours() * 3_600)
        + (date.getUTCMinutes() * 60)
        + date.getUTCSeconds();
    const startSeconds = parseTimeToSeconds(startTime);
    const endSeconds = parseTimeToSeconds(endTime);

    if (startSeconds <= endSeconds) {
        return timeSeconds >= startSeconds && timeSeconds <= endSeconds;
    }

    return timeSeconds >= startSeconds || timeSeconds <= endSeconds;
};

const isMarketingPushNotifications = (notificationType: NotificationType, channelType: ChannelType): boolean => {
    return notificationType === 'marketing_email' && channelType === 'push';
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