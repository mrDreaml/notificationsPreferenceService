export const getUserPreferences = () => {
    return {
        "quietHours": {
            "start": "22:00",
            "end": "08:00",
            "GMT_offset": 3
        },
        "notifications": [
            { "notificationType": "transactional_email", "channel": "email", "enabled": true },
            { "notificationType": "marketing_email", "channel": "email", "enabled": false },
            { "notificationType": "transactions", "channel": "push", "enabled": true },
            { "notificationType": "transactional_email", "channel": "telegram", "enabled": false },
        ]
    };
};

export const updateUserPreferences = () => {
    return true;
};