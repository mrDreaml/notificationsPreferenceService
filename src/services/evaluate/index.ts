import * as evaluateModel from '../../models/evaluate/index.ts';
import type { UUID } from 'crypto';
import type { NotificationType, ChannelType, RegionType } from '../../config/db.types.ts';

type EvaluateNotificationParams = {
    userId: UUID;
    payload: {
        notificationType: NotificationType;
        channelType: ChannelType;
        regionType: RegionType;
        datetime: string;
    };
};

export const evaluateNotification = async (params: EvaluateNotificationParams) => {
    const result = await evaluateModel.evaluateNotification(params);

    return {
        "decision": "deny",
        "reason": "blocked_by_global_policy"
    };
};