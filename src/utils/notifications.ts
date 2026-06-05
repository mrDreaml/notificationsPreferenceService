import type { NotificationType, ChannelType } from '../config/db.types.ts';

export const parseTimeToSeconds = (time: string): number => {
    const [hoursStr, minutesStr, secondsStr = '0'] = time.split(':');

    return (Number(hoursStr) * 3_600) + (Number(minutesStr) * 60) + Number(secondsStr);
};

export const checkQuietHours = (dateTime: string, startTime: string, endTime: string): boolean => {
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

export const isMarketingPushNotifications = (notificationType: NotificationType, channelType: ChannelType): boolean => {
    return notificationType === 'marketing_email' && channelType === 'push';
};
