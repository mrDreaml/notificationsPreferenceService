CREATE TYPE NOTIFICATION_TYPE AS ENUM ('transactional_email', 'marketing_email', 'transactions', 'telegram');

CREATE TYPE CHANNEL_TYPE AS ENUM ('email', 'sms', 'push', 'telegram');

CREATE TYPE REGION_TYPE AS ENUM ('EU', 'US', 'UK', 'CA');

CREATE TABLE default_notification_preferences (
    id SERIAL PRIMARY KEY,
    notification_type NOTIFICATION_TYPE NOT NULL,
    channel_type CHANNEL_TYPE NOT NULL,
    allowed BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT unique_default_notification_channel UNIQUE (
        notification_type,
        channel_type
    )
);

CREATE TABLE individual_notification_preferences (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    notification_type NOTIFICATION_TYPE NOT NULL,
    channel_type CHANNEL_TYPE NOT NULL,
    allowed BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT unique_user_notification_channel UNIQUE (
        user_id,
        notification_type,
        channel_type
    )
);

CREATE TABLE global_notification_policies (
    id SERIAL PRIMARY KEY,
    notification_type NOTIFICATION_TYPE NOT NULL,
    channel_type CHANNEL_TYPE NOT NULL,
    region_type REGION_TYPE NOT NULL,
    allowed BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT unique_global_notification_policy UNIQUE (
        notification_type,
        channel_type,
        region_type
    )
);

CREATE TABLE quiet_hours (
    user_id UUID PRIMARY KEY,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL
);